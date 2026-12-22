import { ScrollView, StyleSheet, Text, View } from 'react-native';

import PressableScale from '@/components/pressable-scale';
import { color, font, layout, radius, space } from '@/theme/tokens';

type Props = {
  types: string[];
  selected: string | null;
  onSelect: (type: string | null) => void;
};

export default function TypeChips({ types, selected, onSelect }: Props) {
  if (types.length === 0) {
    return null;
  }

  return (
    <ScrollView
      horizontal
      nestedScrollEnabled
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      contentContainerStyle={styles.row}>
      <Chip label="Todos" selected={selected === null} onPress={() => onSelect(null)} />
      {types.map((type) => (
        <Chip
          key={type}
          label={type}
          selected={selected === type}
          onPress={() => onSelect(type)}
        />
      ))}
    </ScrollView>
  );
}

function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.chip, selected ? styles.chipOn : styles.chipOff]}>
      {selected ? <View style={styles.dot} /> : null}
      <Text style={[styles.label, selected ? styles.labelOn : styles.labelOff]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  scroller: {
    flexGrow: 0,
    height: layout.minTouch,
  },
  row: {
    gap: space.sm,
    paddingRight: space.screen,
    alignItems: 'center',
    minHeight: layout.minTouch,
  },
  chip: {
    minHeight: layout.minTouch,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  chipOn: {
    backgroundColor: color.primary,
  },
  chipOff: {
    backgroundColor: color.content,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: color.background,
  },
  label: {
    ...font.metaKey,
  },
  labelOn: {
    color: color.background,
  },
  labelOff: {
    color: color.textBase,
  },
});
