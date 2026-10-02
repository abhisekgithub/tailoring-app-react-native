/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testTimeout: 15000,
  testMatch: ['**/__tests__/**/*.[jt]s?(x)', '**/?(*.)+(spec|test).[jt]s?(x)'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg|react-native-element-dropdown)',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^const/(.*)$': '<rootDir>/const/$1',
  },
  collectCoverageFrom: [
    'src/auth/**/*.{ts,tsx}',
    'src/components/**/*.{ts,tsx}',
    'src/core/client/**/*.{ts,tsx}',
    'src/core/MtProductList.tsx',
    'src/core/monitoring.ts',
    'src/service/**/*.{ts,tsx}',
    'src/store/**/*.{ts,tsx}',
    'src/utils/**/*.{ts,tsx}',
    'src/screens/LoginScreen.tsx',
    'const/**/*.{ts,tsx}',
    'App.tsx',
    '!**/*.d.ts',
  ],
  coveragePathIgnorePatterns: [
    '/node_modules/',
    'src/core/AddSell.tsx',
    'src/core/AddWorker.tsx',
    'src/core/ImagePicker.tsx',
    'src/core/MapStatic.tsx',
    'src/core/MtMapView.tsx',
    'src/core/MtMarker.tsx',
    'src/core/db.js',
    'src/screens/RegisterScreen.tsx',
  ],
  coverageThreshold: {
    global: {
      statements: 35,
      branches: 25,
      functions: 35,
      lines: 35,
    },
  },
};
