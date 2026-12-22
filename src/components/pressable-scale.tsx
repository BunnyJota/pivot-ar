import * as Haptics from 'expo-haptics';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { motion, pressScale } from '@/theme/tokens';

type Props = Omit<PressableProps, 'style'> & {
  children: React.ReactNode;
  /** Estilo del area presionable. El scale se aplica a un contenedor aparte. */
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  haptic?: 'light' | 'medium' | 'none';
};

/**
 * Feedback de presion compartido por botones y cards: scale en press-in, nunca al
 * soltar, y solo transform para no disparar un layout pass.
 */
export default function PressableScale({
  children,
  style,
  containerStyle,
  haptic = 'light',
  disabled,
  ...rest
}: Props) {
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: withTiming(1 - pressed.value * (1 - pressScale), {
          duration: motion.press,
          easing: motion.easeOut,
        }),
      },
    ],
  }));

  return (
    <Animated.View style={[animatedStyle, containerStyle]}>
      <Pressable
        {...rest}
        disabled={disabled}
        onPressIn={(event) => {
          pressed.value = 1;
          if (haptic !== 'none') {
            Haptics.impactAsync(
              haptic === 'medium'
                ? Haptics.ImpactFeedbackStyle.Medium
                : Haptics.ImpactFeedbackStyle.Light
            );
          }
          rest.onPressIn?.(event);
        }}
        onPressOut={(event) => {
          pressed.value = 0;
          rest.onPressOut?.(event);
        }}
        style={style}>
        {children}
      </Pressable>
    </Animated.View>
  );
}
