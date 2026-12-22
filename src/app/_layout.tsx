import { useFonts } from 'expo-font';
import { requireOptionalNativeModule } from 'expo';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import SplashIntro from '@/components/splash-intro';
import { AuthProvider, useAuth } from '@/lib/auth';
import { color } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync();

const PUBLIC_ROUTES = new Set(['login', 'privacy', 'terms']);

function hideExpoTools() {
  try {
    const DevMenuPreferences = requireOptionalNativeModule('DevMenuPreferences');
    void DevMenuPreferences?.setPreferencesAsync?.({
      showFloatingActionButton: false,
      showsAtLaunch: false,
    });
  } catch {
    // El menu de Expo no existe en un build de release.
  }
}

function RootNavigator() {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    if (loading || introDone) {
      return;
    }

    const timeout = setTimeout(() => setIntroDone(true), 900);
    return () => clearTimeout(timeout);
  }, [introDone, loading]);

  useEffect(() => {
    if (!loading && !introDone) {
      return;
    }

    const first = segments[0] ?? '';
    const isPublic = PUBLIC_ROUTES.has(first);

    if (!session && !isPublic) {
      router.replace('/login');
      return;
    }
    if (session && !session.role && first !== 'role') {
      router.replace('/role');
      return;
    }
    if (session && session.role && (isPublic || first === 'role')) {
      router.replace('/(tabs)/library');
    }
  }, [introDone, loading, session, segments, router]);

  useEffect(() => {
    if (!loading) {
      SplashScreen.hideAsync();
    }
  }, [loading]);

  const booting = loading || !introDone;

  if (booting) {
    return <SplashIntro />;
  }

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.background }, animation: 'fade' }} />;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_300Light: require('../../assets/fonts/Inter_300Light.ttf'),
    Inter_400Regular: require('../../assets/fonts/Inter_400Regular.ttf'),
    Inter_500Medium: require('../../assets/fonts/Inter_500Medium.ttf'),
    Inter_600SemiBold: require('../../assets/fonts/Inter_600SemiBold.ttf'),
    Inter_700Bold: require('../../assets/fonts/Inter_700Bold.ttf'),
  });

  useEffect(() => {
    hideExpoTools();
  }, []);

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: color.background }} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
