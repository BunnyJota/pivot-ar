import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, useReducedMotion } from 'react-native-reanimated';

import BrandMark from '@/components/brand-mark';
import PressableScale from '@/components/pressable-scale';
import Screen from '@/components/screen';
import { useAuth } from '@/lib/auth';
import { isFirebaseReady } from '@/lib/firebase';
import { color, font, layout, radius, space } from '@/theme/tokens';

export default function LoginScreen() {
  const reduceMotion = useReducedMotion();
  const { signInWithGoogle, continueLocally, error } = useAuth();
  const [busy, setBusy] = useState(false);

  const enter = async () => {
    setBusy(true);
    try {
      if (isFirebaseReady()) {
        await signInWithGoogle();
      } else {
        await continueLocally();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen contentStyle={styles.body}>
      <Animated.View
        style={styles.hero}
        entering={reduceMotion ? undefined : FadeIn.duration(400)}>
        <BrandMark width={88} />
        <Animated.View
          entering={reduceMotion ? undefined : FadeInDown.delay(160).duration(420)}>
          <Text style={styles.title}>
            Start with <Text style={styles.titleAccent}>Pivot</Text>
          </Text>
          <Text style={styles.subtitle}>
            Place classroom objects in the room. One phone, then the whole class.
          </Text>
        </Animated.View>
      </Animated.View>

      <Animated.View
        style={styles.actions}
        entering={reduceMotion ? undefined : FadeInDown.delay(280).duration(360)}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Continue with Google"
          accessibilityState={{ busy: busy || undefined }}
          disabled={busy}
          onPress={enter}
          haptic="medium"
          style={styles.googleButton}>
          {busy ? (
            <ActivityIndicator color="#000000" />
          ) : (
            <>
              <View style={styles.googleMark}><Text style={styles.googleMarkLabel}>G</Text></View>
              <Text style={styles.googleLabel}>Continue with Google</Text>
            </>
          )}
        </PressableScale>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Already have an account? Sign in"
          onPress={enter}
          disabled={busy}
          style={styles.secondary}
          hitSlop={space.md}>
          <Text style={styles.secondaryLabel}>Already have an account?</Text>
        </Pressable>

        {error ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {error}
          </Text>
        ) : null}
      </Animated.View>

      <Text style={styles.legal}>
        By continuing you agree to the{' '}
        <Link href="/terms" style={styles.legalLink}>
          Terms
        </Link>
        {' and '}
        <Link href="/privacy" style={styles.legalLink}>
          Privacy Policy
        </Link>
        .
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: space.screen,
    justifyContent: 'space-between',
  },
  hero: {
    paddingTop: space.xxl,
    alignItems: 'center',
    gap: space.xxl,
  },
  title: {
    ...font.hero,
    color: color.textBase,
    textAlign: 'center',
  },
  titleAccent: {
    color: color.primary,
  },
  subtitle: {
    ...font.body,
    color: color.textOnDark,
    textAlign: 'center',
    marginTop: space.md,
  },
  actions: {
    width: '100%',
    alignItems: 'center',
    gap: space.sm,
  },
  googleButton: {
    minHeight: layout.ctaHeight,
    width: '100%',
    borderRadius: radius.pill,
    backgroundColor: color.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
  },
  googleMark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleMarkLabel: {
    ...font.button,
    color: '#000000',
  },
  googleLabel: {
    ...font.button,
    color: '#000000',
  },
  secondary: {
    minHeight: layout.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  secondaryLabel: {
    ...font.link,
    color: color.primary,
    textAlign: 'center',
  },
  error: {
    ...font.bodySm,
    color: color.danger,
    textAlign: 'center',
  },
  legal: {
    ...font.bodySm,
    color: color.textMuted,
    paddingVertical: space.lg,
  },
  legalLink: {
    color: color.primary,
    textDecorationLine: 'underline',
  },
});
