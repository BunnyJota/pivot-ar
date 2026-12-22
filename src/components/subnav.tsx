import { type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import ArrowLeft from '@/assets/icons/arrow-left.svg';
import PressableScale from '@/components/pressable-scale';
import { color, font, layout, space } from '@/theme/tokens';

type Props = {
  title: string;
  trailing?: ReactNode;
  onBack?: () => void;
};

export default function Subnav({ title, trailing, onBack }: Props) {
  const router = useRouter();

  return (
    <View style={styles.row}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onBack ?? (() => router.back())}
        haptic="light"
        style={styles.back}>
        <ArrowLeft width={22} height={22} color={color.white} />
      </PressableScale>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.trailing}>{trailing}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: layout.minTouch,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.sm,
    gap: space.sm,
  },
  back: {
    width: layout.minTouch,
    height: layout.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...font.sectionTitle,
    color: color.white,
    flex: 1,
  },
  trailing: {
    minWidth: layout.minTouch,
    minHeight: layout.minTouch,
    maxWidth: 140,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
