import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import ActionButton from '@/components/action-button';
import { color, font, radius, space } from '@/theme/tokens';

/**
 * Placeholder de card mientras carga el catalogo. Reserva el mismo alto que la
 * card real para que la rejilla no salte cuando llegan los datos.
 */
export function CardSkeleton() {
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(0.5);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    pulse.value = withRepeat(withTiming(1, { duration: 900 }), -1, true);
  }, [reduceMotion, pulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 0.6 : pulse.value,
  }));

  return (
    <Animated.View style={[styles.skeleton, animatedStyle]}>
      <View style={styles.skeletonMedia} />
      <View style={styles.skeletonMeta}>
        <View style={[styles.skeletonLine, { width: '70%' }]} />
        <View style={[styles.skeletonLine, { width: '40%' }]} />
      </View>
    </Animated.View>
  );
}

type MessageProps = {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** Vacio y error comparten forma: nombran el problema y ofrecen la salida. */
function Message({ title, body, actionLabel, onAction }: MessageProps) {
  return (
    <View style={styles.message}>
      <Text style={styles.messageTitle}>{title}</Text>
      <Text style={styles.messageBody}>{body}</Text>
      {actionLabel && onAction ? (
        <ActionButton label={actionLabel} onPress={onAction} variant="secondary" />
      ) : null}
    </View>
  );
}

export function EmptyState(props: MessageProps) {
  return <Message {...props} />;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Message
      title="Algo se rompio"
      body={message}
      actionLabel={onRetry ? 'Reintentar' : undefined}
      onAction={onRetry}
    />
  );
}

/** Placeholder de card de experiencia (tienda), mas alta que la rejilla. */
export function ExperienceSkeleton() {
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(0.5);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    pulse.value = withRepeat(withTiming(1, { duration: 900 }), -1, true);
  }, [reduceMotion, pulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 0.6 : pulse.value,
  }));

  return (
    <Animated.View style={[styles.experience, animatedStyle]}>
      <View style={styles.experienceMedia} />
      <View style={styles.skeletonMeta}>
        <View style={[styles.skeletonLine, styles.experienceLine, { width: '70%' }]} />
        <View style={[styles.skeletonLine, styles.experienceLine, { width: '40%' }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    flex: 1,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.cardBorder,
    overflow: 'hidden',
  },
  experience: {
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: color.content,
  },
  experienceMedia: {
    height: 220,
    backgroundColor: color.subContent,
  },
  experienceLine: {
    backgroundColor: color.subContent,
  },
  skeletonMedia: {
    aspectRatio: 1,
    backgroundColor: color.content,
  },
  skeletonMeta: {
    padding: space.sm,
    gap: space.sm,
  },
  skeletonLine: {
    height: 10,
    borderRadius: space.xs,
    backgroundColor: color.content,
  },
  message: {
    paddingVertical: space.xxxl,
    paddingHorizontal: space.screen,
    alignItems: 'center',
    gap: space.md,
  },
  messageTitle: {
    ...font.cardTitle,
    color: color.textBase,
    textAlign: 'center',
  },
  messageBody: {
    ...font.bodySm,
    color: color.textBody,
    textAlign: 'center',
    // Medida legible: no una linea de borde a borde.
    maxWidth: 320,
  },
});
