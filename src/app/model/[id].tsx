import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ActionButton from '@/components/action-button';
import OrbitPreview from '@/components/orbit-preview';
import { ErrorState } from '@/components/states';
import Subnav from '@/components/subnav';
import { describeExperience, experienceHeadline } from '@/lib/experience';
import { getModel, type CatalogModel } from '@/lib/models';
import { color, font, radius, space } from '@/theme/tokens';

export default function ModelDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [model, setModel] = useState<CatalogModel | null | undefined>(undefined);

  useEffect(() => {
    getModel(id)
      .then(setModel)
      .catch(() => setModel(null));
  }, [id]);

  const headline = model ? experienceHeadline(model) : null;
  const rows = model ? describeExperience(model) : [];

  return (
    <View style={styles.screen}>
      <View style={{ paddingTop: insets.top }}>
        <Subnav title="Experiencia" />
      </View>

      {model === null ? (
        <ErrorState
          message="Esta experiencia ya no está en el catálogo."
          onRetry={() => router.back()}
        />
      ) : (
        <>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}>
            <OrbitPreview thumbnail={model?.thumbnail ?? null} />

            <View style={styles.copy}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{model?.title ?? ' '}</Text>
                {headline ? (
                  <View style={styles.pill}>
                    <View style={styles.pillDot} />
                    <Text style={styles.pillLabel}>{headline.status}</Text>
                  </View>
                ) : null}
              </View>
              {headline ? (
                <Text style={styles.tracking}>{headline.tracking}</Text>
              ) : null}
              {model?.description ? (
                <Text style={styles.description}>{model.description}</Text>
              ) : null}

              <View style={styles.rows}>
                {rows.map((row) => (
                  <View key={row.label} style={styles.row}>
                    <Text style={styles.rowLabel}>{row.label}</Text>
                    <Text style={styles.rowValue}>{row.value}</Text>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>

          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, space.md) + space.md },
            ]}>
            <ActionButton
              label="Añadir a Pivot"
              disabled={!model}
              onPress={() =>
                router.push({ pathname: '/(tabs)/pivot', params: { model: model?.key ?? '' } })
              }
            />
          </View>
        </>
      )}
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
