import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { useContext } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthContext, AuthContextProvider } from '@/store/auth.store';
import ErrorBoundary from '@/components/ErrorBoundary';
import { initMonitoring, wrapRootComponent } from '@/core/monitoring';
import { isManager } from '@/utils/roles';
import LoginScreen from './src/screens/LoginScreen';
import OwnerApp from './src/modules/OwnerApp';
import WorkerApp from './src/modules/WorkerApp';

initMonitoring();

function CustomerStub() {
  return (
    <View style={styles.container} testID="customer-stub">
      <Text>Customer portal is not available in v1.</Text>
      <StatusBar style="auto" />
    </View>
  );
}

function AuthStack() {
  return <LoginScreen />;
}

export function AppRoot() {
  const authContext = useContext(AuthContext);
  const user = authContext?.user;
  if (user) {
    if (isManager(user.role)) {
      return <OwnerApp />;
    }
    if (user.role === 'WORKER') {
      return <WorkerApp />;
    }
    if (user.role === 'CUSTOMER') {
      return <CustomerStub />;
    }
  }
  return <AuthStack />;
}

function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <StatusBar style="light" />
        <AuthContextProvider>
          <AppRoot />
        </AuthContextProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

export default wrapRootComponent(App);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
