import fs from 'node:fs';
import path from 'node:path';

import type { ExpoConfig } from 'expo/config';

const ANDROID_PACKAGE = 'com.pivot.ar';

// El gate previo (docs/SETUP.md) pide google-services.json en la raiz. Se declara
// solo si existe, para que los bloques 1 a 4 puedan hacer prebuild sin Firebase.
const googleServicesFile = 'google-services.json';
const hasGoogleServices = fs.existsSync(path.join(__dirname, googleServicesFile));

const config: ExpoConfig = {
  name: 'Pivot',
  slug: 'pivot',
  version: '0.1.0',
  scheme: 'pivot',
  orientation: 'portrait',
  userInterfaceStyle: 'dark',
  androidStatusBar: {
    backgroundColor: '#030303',
    barStyle: 'light-content',
    translucent: true,
  },
  icon: './assets/images/icon.png',
  platforms: ['android', 'ios'],
  android: {
    package: ANDROID_PACKAGE,
    ...(hasGoogleServices ? { googleServicesFile } : {}),
    adaptiveIcon: {
      backgroundColor: '#030303',
      foregroundImage: './assets/images/android-icon-foreground.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    permissions: ['android.permission.CAMERA', 'android.permission.INTERNET'],
    predictiveBackGestureEnabled: false,
  },
  ios: {
    bundleIdentifier: ANDROID_PACKAGE,
    icon: './assets/expo.icon',
    infoPlist: {
      NSCameraUsageDescription:
        'Pivot usa la camara para anclar modelos 3D en tu espacio y compartirlos con la clase.',
    },
  },
  plugins: [
    'expo-router',
    [
      'expo-font',
      {
        fonts: [
          './assets/fonts/Inter_300Light.ttf',
          './assets/fonts/Inter_400Regular.ttf',
          './assets/fonts/Inter_500Medium.ttf',
          './assets/fonts/Inter_600SemiBold.ttf',
          './assets/fonts/Inter_700Bold.ttf',
        ],
      },
    ],
    [
      'expo-dev-client',
      {
        toolsButton: false,
        skipOnboarding: true,
        showMenuAtLaunch: false,
      },
    ],
    'expo-image',
    // Los plugins de Firebase abortan el prebuild si no encuentran el
    // google-services.json, asi que se registran bajo el mismo gate que el fichero.
    // El modulo nativo de Google Sign-In se autolinkea solo en Android; su config
    // plugin solo aporta el URL scheme de iOS, que entra en la Etapa 6.
    ...(hasGoogleServices
      ? (['@react-native-firebase/app', '@react-native-firebase/auth'] as const)
      : []),
    [
      'expo-build-properties',
      {
        android: {
          // ARCore exige 24. Filament, el renderer de SceneView, va a 26.
          minSdkVersion: 26,
          compileSdkVersion: 36,
          targetSdkVersion: 36,
          // No se toca kotlinVersion: solo cambia la stdlib, no el compilador que
          // fija React Native (2.1), y esa mezcla rompe expo-modules-core. Por eso
          // SceneView esta fijado a 2.3.0, la ultima compilada con Kotlin 2.0.
        },
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#030303',
        image: './assets/images/splash-icon.png',
        imageWidth: 88,
      },
    ],
    './plugins/withArcoreApiKey',
    './plugins/withPivotArAssets',
  ],
  experiments: {
    typedRoutes: true,
  },
};

export default config;
