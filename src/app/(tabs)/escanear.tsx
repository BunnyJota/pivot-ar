import { useState } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ActionButton from '@/components/action-button';
import ScreenHeader from '@/components/screen-header';
import { tabBarContentPadding } from '@/components/tab-bar';
import { useAuth } from '@/lib/auth';
import { isFirebaseReady } from '@/lib/firebase';
import { getRoom } from '@/lib/rooms';
import { isValidRoomCode } from '@/lib/schema';
import { color, font, layout, radius, space } from '@/theme/tokens';

export default function EscanearScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const isTeacher = session?.role === 'teacher';

  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const join = async () => {
    Keyboard.dismiss();
    setMessage(null);
    if (!isValidRoomCode(code)) {
      setMessage('El código tiene 6 dígitos. Pídeselo a quien da la clase.');
      return;
    }
    if (!isFirebaseReady()) {
      setMessage('Esta build no tiene Firebase. La sala viva necesita esa conexión.');
      return;
    }

    setBusy(true);
    try {
      const room = await getRoom(code);
      if (!room) {
        setMessage('No hay una sala con ese código. Revisa los dígitos.');
        return;
      }
      setMessage(
        'La sala existe. El lobby y el ancla compartida llegan en la Etapa 3; por ahora el código ya sirve para comprobar.',
      );
    } catch (cause: unknown) {
      setMessage(cause instanceof Error ? cause.message : 'No se pudo leer la sala.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: insets.top, paddingBottom: tabBarContentPadding(insets.bottom) },
      ]}>
      <View style={styles.header}>
        <ScreenHeader title="Escanear" />
        <Text style={styles.lead}>
          Como en Assemblr o JigSpace: un QR abre el objeto en el espacio. Hoy
          se entra con el código de 6 dígitos; la cámara para el QR llega con
          la sala compartida.
        </Text>
      </View>

      <View style={styles.body}>
        <View style={styles.qrSlot} accessibilityLabel="Hueco para el escáner QR">
          <View style={styles.qrCorner} />
          <Text style={styles.qrHint}>El visor QR se monta aquí</Text>
        </View>

        <Text nativeID="room-code-label" style={styles.label}>
          O escribe el código
        </Text>
        <TextInput
          accessibilityLabelledBy="room-code-label"
          accessibilityLabel="Código de sala"
          value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          maxLength={6}
          placeholder="482013"
          placeholderTextColor={color.placeholder}
          style={styles.input}
        />

        <ActionButton label="Unirse" onPress={join} loading={busy} disabled={busy} />

        {isTeacher ? (
          <Text style={styles.hint}>
            Para dar clase, elige un proyecto en Inicio o Tienda y ábrelo en
            Pivot. El QR de la sala se genera al anclar.
          </Text>
        ) : null}

        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.background,
  },
  header: {
    paddingHorizontal: space.screen,
    paddingTop: space.md,
    paddingBottom: space.md,
    gap: space.sm,
  },
  lead: {
    ...font.bodySm,
    color: color.textBody,
  },
  body: {
    paddingHorizontal: space.screen,
    gap: space.md,
  },
  qrSlot: {
    aspectRatio: 1.4,
    maxHeight: 180,
    borderRadius: radius.card,
    backgroundColor: color.content,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: color.cardBorder,
  },
  qrCorner: {
    position: 'absolute',
    width: 28,
    height: 28,
    top: space.lg,
    left: space.lg,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: color.primary,
  },
  qrHint: {
    ...font.meta,
    color: color.textBody,
  },
  label: {
    ...font.meta,
    color: color.textBody,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    minHeight: layout.fieldHeight,
    borderRadius: radius.field,
    backgroundColor: color.content,
    paddingHorizontal: space.lg,
    ...font.hero,
    color: color.textBase,
    letterSpacing: 8,
    textAlign: 'center',
  },
  hint: {
    ...font.bodySm,
    color: color.textBody,
  },
  message: {
    ...font.bodySm,
    color: color.textBase,
  },
});
