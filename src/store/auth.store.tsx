import { createContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { ActivityIndicator } from 'react-native';

import { LoginResponse, LoginResUserRes } from '@/model/AuthModel';
import { setAuthToken, setLogoutHandler } from '@/core/client/client';

const USER_PROFILE_KEY = 'userProfile';
const JWT_SECURE_KEY = 'jwtToken';
const LEGACY_USER_KEY = 'user';

const AuthContext = createContext<{
  isAuthenticated: boolean;
  user: LoginResUserRes | null;
  jwtToken: string | null;
  login: (user: LoginResponse) => Promise<void>;
  logout: () => Promise<void>;
}>({
  isAuthenticated: false,
  user: null,
  jwtToken: null,
  login: () => Promise.resolve(),
  logout: async () => {},
});

async function clearAuthStorage() {
  await Promise.all([
    AsyncStorage.multiRemove([USER_PROFILE_KEY, LEGACY_USER_KEY]),
    SecureStore.deleteItemAsync(JWT_SECURE_KEY).catch(() => undefined),
  ]);
}

function AuthContextProvider({ children }: { children: React.ReactNode }) {
  const [isAuthCheck, setIsAuthCheck] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [jwtToken, setJwtToken] = useState<string | null>(null);
  const [user, setUser] = useState<LoginResUserRes | null>(null);

  async function logout() {
    setIsAuthenticated(false);
    setUser(null);
    setJwtToken(null);
    setAuthToken(null);
    try {
      await clearAuthStorage();
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  }

  useEffect(() => {
    async function loadUserData() {
      try {
        const [secureToken, profileRaw, legacyRaw] = await Promise.all([
          SecureStore.getItemAsync(JWT_SECURE_KEY),
          AsyncStorage.getItem(USER_PROFILE_KEY),
          AsyncStorage.getItem(LEGACY_USER_KEY),
        ]);

        if (secureToken && profileRaw) {
          const profile = JSON.parse(profileRaw) as LoginResUserRes;
          setIsAuthenticated(true);
          setUser(profile);
          setJwtToken(secureToken);
          setLogoutHandler(logout);
          setAuthToken(secureToken);
        } else if (legacyRaw) {
          // One-time migration from plaintext AsyncStorage JWT storage.
          const parsed = JSON.parse(legacyRaw) as LoginResponse;
          if (parsed?.jwtToken && parsed?.userRes) {
            await SecureStore.setItemAsync(JWT_SECURE_KEY, parsed.jwtToken);
            await AsyncStorage.setItem(
              USER_PROFILE_KEY,
              JSON.stringify(parsed.userRes),
            );
            await AsyncStorage.removeItem(LEGACY_USER_KEY);
            setIsAuthenticated(true);
            setUser(parsed.userRes);
            setJwtToken(parsed.jwtToken);
            setLogoutHandler(logout);
            setAuthToken(parsed.jwtToken);
          }
        }
      } catch (error) {
        console.error('Error loading user data:', error);
        await clearAuthStorage();
      } finally {
        setIsAuthCheck(true);
      }
    }
    loadUserData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(userPayload: LoginResponse) {
    try {
      await SecureStore.setItemAsync(JWT_SECURE_KEY, userPayload.jwtToken);
      await AsyncStorage.setItem(
        USER_PROFILE_KEY,
        JSON.stringify(userPayload.userRes),
      );
      await AsyncStorage.removeItem(LEGACY_USER_KEY);
    } catch (error) {
      console.error('Error storing user data:', error);
      throw error;
    }
    setIsAuthenticated(true);
    setUser(userPayload.userRes);
    setJwtToken(userPayload.jwtToken);
    setLogoutHandler(logout);
    setAuthToken(userPayload.jwtToken);
  }

  if (!isAuthCheck) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, user, jwtToken, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext, AuthContextProvider, USER_PROFILE_KEY, JWT_SECURE_KEY };
