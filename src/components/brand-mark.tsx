import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { color, motion } from '@/theme/tokens';

const VB_W = 72;
const VB_H = 91.3578;
const DOT = 12.5338;
const DOT_TOP = 31.1957;

const BOWL =
  'M12.4598 26.586C8.78474 25.5738 6.56604 21.7246 8.30452 18.3322C10.3769 14.2882 13.257 10.6833 16.7922 7.75344C22.1097 3.34642 28.6528 0.679465 35.536 0.113509C42.4191 -0.452446 49.31 1.10992 55.276 4.58917C61.242 8.06842 65.995 13.2966 68.8919 19.566C71.7887 25.8355 72.6895 32.8436 71.4724 39.6419C70.2552 46.4402 66.9788 52.7004 62.0867 57.5753C57.1945 62.4502 50.9228 65.7045 44.1202 66.8977C39.5978 67.6909 34.9859 67.5477 30.5631 66.5049C26.8529 65.6301 25.3597 61.4457 26.9708 57.991V57.991C28.5819 54.5362 32.7229 53.1799 36.5196 53.5206C38.2505 53.6759 40.004 53.6047 41.7354 53.301C45.7516 52.5966 49.4545 50.6752 52.3429 47.797C55.2312 44.9189 57.1656 41.2228 57.8842 37.2091C58.6028 33.1953 58.071 29.0577 56.3607 25.3562C54.6504 21.6546 51.8441 18.5679 48.3218 16.5138C44.7994 14.4596 40.731 13.5372 36.6672 13.8713C32.6033 14.2054 28.7403 15.78 25.6008 18.382C24.2474 19.5036 23.0566 20.7928 22.053 22.2116C19.8517 25.3237 16.1349 27.5982 12.4598 26.586V26.586Z';

const STEM =
  'M21.1979 85.5648L41.4904 39.2136C42.9463 35.8882 41.3738 32.0168 38.0115 30.6484C34.764 29.3267 31.0553 30.8399 29.6593 34.0561L9.51279 80.471C8.10667 83.7105 9.6027 87.4758 12.8487 88.8669C16.0663 90.2459 19.794 88.7717 21.1979 85.5648Z';

type Props = {
  width?: number;
  animate?: boolean;
};

export default function BrandMark({ width = 72, animate = true }: Props) {
  const height = (width * VB_H) / VB_W;
  const reduceMotion = useReducedMotion();
  const play = animate && !reduceMotion;

  const bowl = useSharedValue(play ? 0 : 1);
  const stem = useSharedValue(play ? 0 : 1);
  const dot = useSharedValue(play ? 0 : 1);

  useEffect(() => {
    if (!play) {
      bowl.value = 1;
      stem.value = 1;
      dot.value = 1;
      return;
    }
    const ease = { duration: 480, easing: motion.easeOut };
    bowl.value = withTiming(1, ease);
    stem.value = withDelay(80, withTiming(1, ease));
    dot.value = withDelay(200, withTiming(1, { duration: 360, easing: motion.easeOut }));
  }, [bowl, stem, dot, play]);

  const bowlStyle = useAnimatedStyle(() => ({ opacity: bowl.value }));
  const stemStyle = useAnimatedStyle(() => ({ opacity: stem.value }));
  const dotStyle = useAnimatedStyle(() => ({
    opacity: dot.value,
    transform: [{ scale: 0.4 + dot.value * 0.6 }],
  }));

  const scale = width / VB_W;
  const dotSize = DOT * scale;

  return (
    <View style={{ width, height }} accessibilityRole="image" accessibilityLabel="Pivot">
      <Animated.View style={[StyleSheet.absoluteFill, bowlStyle]}>
        <Svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`}>
          <Path d={BOWL} fill={color.white} />
        </Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, stemStyle]}>
        <Svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`}>
          <Path d={STEM} fill={color.white} />
        </Svg>
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.dot,
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            top: DOT_TOP * scale,
            backgroundColor: color.primary,
          },
          dotStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    left: 0,
  },
});
