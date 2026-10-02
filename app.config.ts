import type { ExpoConfig, ConfigContext } from 'expo/config';

const apiBaseUrl =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://api.example.com/api/';
const baseImageUrl =
  process.env.EXPO_PUBLIC_BASE_IMAGE_URL ?? 'https://api.example.com/images/';
const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '';
const sentryDsn = process.env.EXPO_PUBLIC_SENTRY_DSN ?? '';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Malakar Tailor',
  slug: 'malakar-tailor',
  version: '1.0.0',
  orientation: 'default',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#E6F4FE',
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.malakar.tailor',
    config: {
      googleMapsApiKey,
    },
    infoPlist: {
      NSCameraUsageDescription:
        'Malakar Tailor needs camera access to capture product photos.',
      NSPhotoLibraryUsageDescription:
        'Malakar Tailor needs photo library access to attach product images.',
      NSLocationWhenInUseUsageDescription:
        'Malakar Tailor uses your location only when you pick a shop or delivery point.',
    },
  },
  android: {
    package: 'com.malakar.tailor',
    config: {
      googleMaps: {
        apiKey: googleMapsApiKey,
      },
    },
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    permissions: [
      'android.permission.CAMERA',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
    ],
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    'expo-font',
    [
      'expo-image-picker',
      {
        photosPermissions:
          'Allow Malakar Tailor to access your photos so you can attach product images.',
        cameraPermissions:
          'Allow Malakar Tailor to use the camera to capture product photos.',
      },
    ],
    [
      'react-native-maps',
      {
        androidGoogleMapsApiKey: googleMapsApiKey,
      },
    ],
    'expo-sqlite',
    'expo-secure-store',
  ],
  extra: {
    apiBaseUrl,
    baseImageUrl,
    googleMapsApiKey,
    sentryDsn,
    eas: {
      projectId: '13f7901c-6f60-4622-8f69-b810d8d0e0cf',
    },
  },
});
