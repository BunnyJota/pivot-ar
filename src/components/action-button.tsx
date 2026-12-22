import * as Haptics from 'expo-haptics';
import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { color, font, layout, motion, pressScale, radius, space } from '@/theme/tokens';

type Variant = 'primary' | 'secondary';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function ActionButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: Props) {
  const pressed = useSharedValue(0);
  const inactive = disabled || loading;

  // scale y opacity solo: nada que dispare un layout pass.
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: withTiming(1 - pressed.value * (1 - pressScale), { duration: motion.press, easing: motion.easeOut }) },
    ],
  }));

  return (
    <Animated.View style={[animatedStyle, { width: '100%' }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: inactive, busy: loading }}
        accessibilityLabel={label}
        disabled={inactive}
        // Feedback en press-in, no al soltar.
        onPressIn={() => {
          pressed.value = 1;
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
        onPressOut={() => {
          pressed.value = 0;
        }}
        onPress={onPress}
        style={[
          styles.base,
          variant === 'primary' ? styles.primary : styles.secondary,
          inactive && styles.inactive,
        ]}>
        {loading ? (
          <ActivityIndicator color={variant === 'primary' ? color.background : color.textBase} />
        ) : (
          <Text
            style={[
              styles.label,
              variant === 'primary' ? styles.labelPrimary : styles.labelSecondary,
            ]}>
            {label}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
    minHeight: layout.ctaHeight,
    paddingVertical: space.md,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: color.primary,
  },
  secondary: {
    backgroundColor: color.subContent,
  },
  inactive: {
    opacity: 0.45,
  },
  label: {
    ...font.button,
    textAlign: 'center',
  },
  labelPrimary: {
    color: color.background,
  },
  labelSecondary: {
    color: color.textBase,
  },
});
