import { StyleSheet, Text, View } from 'react-native';

import PlusIcon from '@/assets/icons/plus.svg';
import OrbitPreview from '@/components/orbit-preview';
import PressableScale from '@/components/pressable-scale';
import { experienceHeadline } from '@/lib/experience';
import type { CatalogModel } from '@/lib/models';
import { color, font, layout, radius, space } from '@/theme/tokens';

type Props = {
  model: CatalogModel;
  onOpen: () => void;
  onAdd: () => void;
};

export default function ExperienceCard({ model, onOpen, onAdd }: Props) {
  const headline = experienceHeadline(model);

  return (
    <View style={styles.card}>
      <View style={styles.media}>
        <OrbitPreview thumbnail={model.thumbnail} compact onOpen={onOpen} />
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={`Añadir ${model.title} a Pivot`}
          haptic="medium"
          onPress={onAdd}
          style={styles.add}>
          <PlusIcon width={20} height={20} color={color.background} />
        </PressableScale>
      </View>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${model.title}, ${headline.type}, ${headline.status}`}
        onPress={onOpen}
        style={styles.meta}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={2}>
            {model.title}
          </Text>
          <Text style={styles.status}>{headline.status}</Text>
        </View>
        <Text style={styles.byline} numberOfLines={1}>
          {headline.type} · {model.authorName}
        </Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: color.content,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  media: {
    position: 'relative',
  },
  add: {
    position: 'absolute',
    right: space.md,
    bottom: space.md,
    width: layout.minTouch,
    height: layout.minTouch,
    borderRadius: radius.pill,
    backgroundColor: color.textBase,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    gap: space.xs,
    minHeight: 64,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
  },
  title: {
    ...font.cardTitle,
    color: color.white,
    flex: 1,
  },
  status: {
    ...font.meta,
    color: color.primary,
    marginTop: 3,
  },
  byline: {
    ...font.meta,
    color: color.textBody,
  },
});
