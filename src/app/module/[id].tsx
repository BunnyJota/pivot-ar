import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import cardThumb from '@/assets/images/model-placeholder.png';
import ActionButton from '@/components/action-button';
import OrbitPreview from '@/components/orbit-preview';
import { ErrorState } from '@/components/states';
import Subnav from '@/components/subnav';
import { getArTestModule } from '@/lib/ar-modes';
import { color, font, radius, space } from '@/theme/tokens';

const MODEL_KEY = 'cubo_de_compania';

export default function ArModuleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const module = getArTestModule(id);

  return (
    <View style={styles.screen}>
      <View style={{ paddingTop: insets.top }}>
        <Subnav title="Módulo AR" />
      </View>

      {!module ? (
        <ErrorState
          message="Este módulo ya no está disponible."
          onRetry={() => router.back()}
        />
      ) : (
        <>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}>
            <OrbitPreview thumbnail={cardThumb} />

            <View style={styles.copy}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{module.title}</Text>
                <View style={styles.pill}>
                  <View style={styles.pillDot} />
                  <Text style={styles.pillLabel}>Listo para probar</Text>
                </View>
              </View>
              <Text style={styles.tracking}>{module.tracking}</Text>
              <Text style={styles.description}>{module.description}</Text>

              <View style={styles.rows}>
                <DetailRow label="Seguimiento" value={module.tracking} />
                <DetailRow label="Anclaje" value={module.placement} />
                <DetailRow label="Superficie" value={module.surface} />
                <DetailRow label="Dispositivo" value={module.device} />
                <DetailRow label="Modelo 3D" value="cubo_de_compania.glb · 30 cm" />
              </View>
            </View>
          </ScrollView>

          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, space.md) + space.md },
            ]}>
            <ActionButton
              label="Agregar a Pivot"
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/pivot',
                  params: { arMode: module.mode, model: MODEL_KEY },
                })
              }
            />
          </View>
        </>
      )}
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.background,
  },
  scroll: {
    flex: 1,
  },
  body: {
    paddingBottom: space.lg,
  },
  copy: {
    padding: space.screen,
    gap: space.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
  },
  title: {
    ...font.modelTitle,
    color: color.white,
    flex: 1,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 28,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    backgroundColor: color.content,
  },
  pillDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: color.primary,
  },
  pillLabel: {
    ...font.meta,
    color: color.primary,
  },
  tracking: {
    ...font.bodySm,
    color: color.textBody,
  },
  description: {
    ...font.bodySm,
    color: color.textBody,
  },
  rows: {
    gap: space.md,
    marginTop: space.sm,
  },
  row: {
    gap: space.xs,
  },
  rowLabel: {
    ...font.metaKey,
    color: color.textBody,
  },
  rowValue: {
    ...font.bodySm,
    color: color.textBase,
  },
  footer: {
    paddingHorizontal: space.screen,
    paddingTop: space.md,
    backgroundColor: color.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: color.content,
  },
});
