import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';

import OrbitRing from '@/assets/icons/orbit-ring.svg';
import CubeIcon from '@/assets/icons/nav-pivot.svg';
import { color, font, radius, space } from '@/theme/tokens';

type Thumbnail = number | { uri: string } | null;

type Props = {
  thumbnail: Thumbnail;
  compact?: boolean;
  onOpen?: () => void;
};

function clamp(value: number, min: number, max: number) {
  'worklet';
  return Math.min(max, Math.max(min, value));
}

/**
 * Turntable en la UI: arrastra para girar. No monta ARCore; el GLB se carga
 * al colocar en el espacio.
 */
export default function OrbitPreview({
  thumbnail,
  compact = false,
  onOpen,
}: Props) {
  const focused = useIsFocused();
  const reduceMotion = useReducedMotion();
  const yaw = useSharedValue(28);
  const pitch = useSharedValue(12);
  const dragging = useSharedValue(0);
  const allowSpin = useSharedValue(reduceMotion || !focused ? 0 : 1);

  useEffect(() => {
    allowSpin.value = reduceMotion || !focused ? 0 : 1;
  }, [allowSpin, focused, reduceMotion]);

  useFrameCallback(() => {
    'worklet';
    if (dragging.value === 1 || allowSpin.value === 0) {
      return;
    }
    yaw.value += 0.28;
  });

  const objectStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateX: `${pitch.value}deg` },
      { rotateY: `${yaw.value}deg` },
    ],
  }));

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-24, 24])
        .failOffsetY([-8, 8])
        .onBegin(() => {
          dragging.value = 1;
        })
        .onChange((event) => {
          yaw.value += event.changeX * 0.42;
          pitch.value = clamp(pitch.value - event.changeY * 0.22, -28, 28);
        })
        .onFinalize(() => {
          dragging.value = 0;
        }),
    [dragging, pitch, yaw]
  );

  const tap = useMemo(() => {
    if (!onOpen) {
      return null;
    }
    return Gesture.Tap()
      .maxDistance(10)
      .onEnd(() => {
        runOnJS(onOpen)();
      });
  }, [onOpen]);

  const gesture = useMemo(() => (tap ? Gesture.Exclusive(pan, tap) : pan), [pan, tap]);

  const stageHeight = compact ? 220 : 260;
  const size = compact ? 132 : 176;

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Vista 360 del modelo. Arrastra en horizontal para girar."
        accessibilityHint="El modelo GLB se carga al colocarlo en el espacio."
        accessibilityActions={[
          { name: 'increment', label: 'Girar a la derecha' },
          { name: 'decrement', label: 'Girar a la izquierda' },
        ]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'increment') {
            yaw.value += 18;
          }
          if (event.nativeEvent.actionName === 'decrement') {
            yaw.value -= 18;
          }
        }}
        style={[styles.stage, { height: stageHeight }]}>
        <View style={[styles.plate, { width: size * 0.72, height: 10 }]} />
        <Animated.View style={[styles.object, { width: size, height: size }, objectStyle]}>
          {thumbnail ? (
            <Image source={thumbnail} style={styles.image} contentFit="contain" />
          ) : (
            <View style={styles.fallback}>
              <CubeIcon width={size * 0.46} height={size * 0.46} color={color.primary} />
            </View>
          )}
        </Animated.View>

        <View style={styles.ring} pointerEvents="none">
          <OrbitRing width={compact ? 168 : 220} height={compact ? 30 : 40} color={color.textBody} />
        </View>
        <Text style={styles.hint}>Arrastra · 360°</Text>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  stage: {
    backgroundColor: color.content,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  plate: {
    position: 'absolute',
    bottom: 52,
    borderRadius: radius.pill,
    backgroundColor: color.background,
    opacity: 0.55,
  },
  object: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.subContent,
    borderRadius: radius.card,
  },
  ring: {
    position: 'absolute',
    bottom: 36,
    alignItems: 'center',
  },
  hint: {
    ...font.meta,
    color: color.textBody,
    position: 'absolute',
    bottom: space.md,
  },
});
