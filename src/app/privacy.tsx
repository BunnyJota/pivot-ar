import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ActionButton from '@/components/action-button';
import Screen from '@/components/screen';
import Subnav from '@/components/subnav';
import { ARCORE_DATA_POLICY_URL, grantArcoreConsent } from '@/lib/consent';
import { color, font, radius, space } from '@/theme/tokens';

/**
 * Aviso obligatorio de ARCore antes del primer host de un Cloud Anchor.
 * Google lo exige y, con menores en aulas, el centro lo necesita por escrito.
 * Ver docs/PRIVACY-ARCORE.md para el flujo completo.
 */
export default function PrivacyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [saving, setSaving] = useState(false);

  const accept = async () => {
    setSaving(true);
    await grantArcoreConsent('teacher');
    router.replace('/login');
  };

  return (
    <Screen edges={['top']}>
      <Subnav title="Privacy" onBack={() => router.back()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: space.xl }]}>
        <Text style={styles.title}>Antes de crear una sala</Text>

        <Text style={styles.body}>
          Para que toda la clase vea el mismo objeto en el mismo sitio, Pivot envía a Google una
          descripción visual del espacio: puntos característicos de las superficies que enfoca la
          cámara.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Qué se envía</Text>
          <Text style={styles.cardBody}>
            Coordenadas de puntos de las superficies del aula, no fotos ni vídeo. Google no recibe
            imágenes de la cámara.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Cuánto se guarda</Text>
          <Text style={styles.cardBody}>
            El anclaje caduca solo a las 24 horas. Después, ni Pivot ni Google pueden reconstruir la
            sala.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quién decide</Text>
          <Text style={styles.cardBody}>
            Acepta el docente en nombre de la clase. Los alumnos que se unen con código no envían
            nada: solo descargan el anclaje.
          </Text>
        </View>

        <Pressable
          accessibilityRole="link"
          onPress={() => WebBrowser.openBrowserAsync(ARCORE_DATA_POLICY_URL)}
          style={styles.link}>
          <Text style={styles.linkText}>Política de datos de ARCore</Text>
        </Pressable>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.md) + space.md }]}>
        <ActionButton label="Entiendo y continúo" onPress={accept} loading={saving} />
        <ActionButton
          label="No, gracias"
          variant="secondary"
          onPress={() => router.back()}
          style={styles.secondaryButton}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: space.screen,
    gap: space.lg,
  },
  title: {
    ...font.pageTitle,
    color: color.textBase,
  },
  body: {
    ...font.body,
    color: color.textBody,
  },
  card: {
    backgroundColor: color.content,
    borderRadius: radius.card,
    padding: space.lg,
    gap: space.xs,
  },
  cardTitle: {
    ...font.cardTitle,
    color: color.textBase,
  },
  cardBody: {
    ...font.body,
    color: color.textBody,
  },
  link: {
    paddingVertical: space.md,
  },
  linkText: {
    ...font.body,
    color: color.primary,
    textDecorationLine: 'underline',
  },
  footer: {
    paddingHorizontal: space.screen,
    paddingTop: space.lg,
    gap: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: color.separator,
  },
  secondaryButton: {
    marginBottom: 0,
  },
});
