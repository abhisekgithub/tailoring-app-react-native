import React from 'react';
import { Text } from 'react-native';
import { render, waitFor, fireEvent, act } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

import {
  AuthContext,
  AuthContextProvider,
  JWT_SECURE_KEY,
  USER_PROFILE_KEY,
} from '@/store/auth.store';
import { setAuthToken } from '@/core/client/client';

jest.mock('@/core/client/client', () => ({
  setAuthToken: jest.fn(),
  setLogoutHandler: jest.fn(),
  setAuthTokn: jest.fn(),
  setLogoutHanler: jest.fn(),
}));

const sampleUser = {
  email: 'owner@shop.com',
  name: 'Owner',
  phone: '999',
  role: 'OWNER' as const,
  userId: 'u1',
};

function Probe() {
  const ctx = React.useContext(AuthContext);
  return (
    <>
      <Text testID="auth">{ctx.isAuthenticated ? 'yes' : 'no'}</Text>
      <Text testID="role">{ctx.user?.role ?? 'none'}</Text>
      <Text
        testID="login"
        onPress={() => {
          void ctx.login({ jwtToken: 'secure-token', userRes: sampleUser });
        }}
      >
        login
      </Text>
      <Text
        testID="logout"
        onPress={() => {
          void ctx.logout();
        }}
      >
        logout
      </Text>
    </>
  );
}

async function renderAuth() {
  const view = render(
    <AuthContextProvider>
      <Probe />
    </AuthContextProvider>,
  );
  await waitFor(() => expect(view.getByTestId('auth')).toBeTruthy(), {
    timeout: 10000,
  });
  return view;
}

describe('AuthContextProvider', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);
    (SecureStore.setItemAsync as jest.Mock).mockResolvedValue(undefined);
    (SecureStore.deleteItemAsync as jest.Mock).mockResolvedValue(undefined);
    await AsyncStorage.clear();
  });

  it('starts unauthenticated when storage is empty', async () => {
    const { getByTestId } = await renderAuth();
    expect(getByTestId('auth').props.children).toBe('no');
  });

  it('persists JWT in SecureStore and profile in AsyncStorage on login', async () => {
    const { getByTestId } = await renderAuth();
    await act(async () => {
      fireEvent.press(getByTestId('login'));
    });
    await waitFor(() => expect(getByTestId('auth').props.children).toBe('yes'));
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      JWT_SECURE_KEY,
      'secure-token',
    );
    expect(await AsyncStorage.getItem(USER_PROFILE_KEY)).toContain('OWNER');
    expect(setAuthToken).toHaveBeenCalledWith('secure-token');
  });

  it('migrates legacy AsyncStorage JWT payloads', async () => {
    await AsyncStorage.setItem(
      'user',
      JSON.stringify({ jwtToken: 'legacy-token', userRes: sampleUser }),
    );
    const { getByTestId } = await renderAuth();
    expect(getByTestId('role').props.children).toBe('OWNER');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      JWT_SECURE_KEY,
      'legacy-token',
    );
    expect(await AsyncStorage.getItem('user')).toBeNull();
  });

  it('clears secure storage on logout', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('secure-token');
    await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(sampleUser));
    const { getByTestId } = await renderAuth();
    expect(getByTestId('auth').props.children).toBe('yes');
    await act(async () => {
      fireEvent.press(getByTestId('logout'));
    });
    await waitFor(() => expect(getByTestId('auth').props.children).toBe('no'));
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(JWT_SECURE_KEY);
  });
});
