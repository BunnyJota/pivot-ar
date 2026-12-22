import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ActionButton from '@/components/action-button';
import Screen from '@/components/screen';
import Subnav from '@/components/subnav';
import { canManageCatalog, useAuth } from '@/lib/auth';
import { toModelKey, uploadModel } from '@/lib/models';
import { color, font, layout, radius, space } from '@/theme/tokens';

/** Tope pragmatico: por encima, cargar el glb en el telefono del alumno tarda mas
 *  que la clase. El limite real habra que afinarlo con modelos de verdad. */
const MAX_BYTES = 25 * 1024 * 1024;

type Picked = { uri: string; name: string; size: number };

export default function AdminScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session } = useAuth();

  const [file, setFile] = useState<Picked | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  if (!canManageCatalog(session)) {
    return (
      <Screen contentStyle={styles.centered}>
        <Text style={styles.blocked}>
          Esta pantalla es para quien cura el catalogo de modelos. Tu cuenta no esta en esa lista.
        </Text>
        <ActionButton label="Volver" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  const pick = async () => {
    setMessage(null);
    const result = await DocumentPicker.getDocumentAsync({
      // Android reporta los glb como octet-stream mas veces que con su tipo real.
      type: ['model/gltf-binary', 'application/octet-stream', '*/*'],
      copyToCacheDirectory: true,
    });
    if (result.canceled) {
      return;
    }

    const asset = result.assets[0];
    if (!asset.name.toLowerCase().endsWith('.glb')) {
      setMessage({
        kind: 'error',
        text: 'Solo .glb por ahora: es el formato que carga el renderer de Android.',
      });
      return;
    }
    if ((asset.size ?? 0) > MAX_BYTES) {
      setMessage({
        kind: 'error',
        text: `El archivo pesa ${(((asset.size ?? 0) / 1024 / 1024) | 0)} MB y el tope es ${
          MAX_BYTES / 1024 / 1024
        } MB.`,
      });
      return;
    }

    setFile({ uri: asset.uri, name: asset.name, size: asset.size ?? 0 });
    if (!title) {
      setTitle(asset.name.replace(/\.glb$/i, ''));
    }
  };

  const submit = async () => {
    if (!file || !title.trim() || !session) {
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const created = await uploadModel({
        localUri: file.uri,
        title,
        description,
        category,
        sizeBytes: file.size,
        authorId: session.uid,
        authorName: session.displayName,
      });
      setMessage({ kind: 'ok', text: `"${created.title}" ya esta en la biblioteca.` });
      setFile(null);
      setTitle('');
      setCategory('');
      setDescription('');
    } catch (cause) {
      setMessage({
        kind: 'error',
        text: cause instanceof Error ? cause.message : 'No se pudo subir el modelo.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen edges={['top']}>
      <Subnav title="Nuevo modelo" />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl }]}
        keyboardShouldPersistTaps="handled">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Elegir archivo glb"
          onPress={pick}
          style={styles.dropzone}>
          <Text style={styles.dropzoneTitle}>
            {file ? file.name : 'Elegir un archivo .glb'}
          </Text>
          <Text style={styles.dropzoneHint}>
            {file
              ? `${(file.size / 1024 / 1024).toFixed(1)} MB`
              : `Maximo ${MAX_BYTES / 1024 / 1024} MB`}
          </Text>
        </Pressable>

        <Field label="Titulo" value={title} onChangeText={setTitle} placeholder="Carabela" />
        {title.trim() ? <Text style={styles.keyHint}>clave: {toModelKey(title)}</Text> : null}

        <Field
          label="Categoria"
          value={category}
          onChangeText={setCategory}
          placeholder="Historia"
        />
        <Field
          label="Descripcion"
          value={description}
          onChangeText={setDescription}
          placeholder="Que es y para que sirve en clase."
          multiline
        />

        {message ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.message, message.kind === 'error' ? styles.error : styles.ok]}>
            {message.text}
          </Text>
        ) : null}

        <ActionButton
          label="Subir al catalogo"
          onPress={submit}
          loading={busy}
          disabled={!file || !title.trim()}
        />
      </ScrollView>
    </Screen>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  multiline?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={color.placeholder}
        multiline={multiline}
        style={[styles.input, multiline && styles.inputMultiline]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    justifyContent: 'center',
    padding: space.screen,
    gap: space.screen,
  },
  blocked: {
    ...font.body,
    color: color.textBody,
    textAlign: 'center',
  },
  content: {
    padding: space.screen,
    gap: space.screen,
  },
  dropzone: {
    borderRadius: radius.card,
    borderWidth: 2,
    borderColor: color.separator,
    borderStyle: 'dashed',
    padding: space.xl,
    alignItems: 'center',
    gap: space.sm,
  },
  dropzoneTitle: {
    ...font.cardTitle,
    color: color.textBase,
    textAlign: 'center',
  },
  dropzoneHint: {
    ...font.meta,
    color: color.textBody,
  },
  field: {
    gap: space.sm,
  },
  fieldLabel: {
    ...font.meta,
    color: color.textBody,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    minHeight: layout.minTouch,
    borderRadius: radius.field,
    backgroundColor: color.content,
    paddingHorizontal: space.lg,
    ...font.bodySm,
    color: color.textBase,
  },
  inputMultiline: {
    minHeight: 96,
    paddingTop: space.md,
    textAlignVertical: 'top',
  },
  keyHint: {
    ...font.meta,
    color: color.separator,
    marginTop: -space.md,
  },
  message: {
    ...font.bodySm,
  },
  ok: {
    color: color.primary,
  },
  error: {
    color: color.danger,
  },
});
