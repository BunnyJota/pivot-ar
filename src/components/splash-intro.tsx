import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import BrandMark from '@/components/brand-mark';
import { color, motion } from '@/theme/tokens';

/**
 * Pantalla de arranque de Pivot.
 * Mantiene la marca centrada mientras se resuelven fuentes y sesión.
 */
export default function SplashIntro() {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(0);
  const scale = useSharedValue(reduceMotion ? 1 : 0.92);

  useEffect(() => {
    if (reduceMotion) {
      opacity.value = 1;
      scale.value = 1;
      return;
    }

    opacity.value = withTiming(1, { duration: 180, easing: motion.easeOut });
    scale.value = withTiming(1, { duration: 600, easing: motion.easeOut });
  }, [opacity, reduceMotion, scale]);

  const markStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.center, markStyle]}>
        <BrandMark width={160} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: color.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
