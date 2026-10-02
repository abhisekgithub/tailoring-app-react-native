import React from 'react';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';

import { AppRoot } from '../App';
import { AuthContext } from '@/store/auth.store';
import { LoginResUserRes } from '@/model/AuthModel';
import { isManager } from '@/utils/roles';

jest.mock('../src/modules/OwnerApp', () => {
  const { Text } = require('react-native');
  return { __esModule: true, default: () => <Text testID="owner-app">owner</Text> };
});
jest.mock('../src/modules/WorkerApp', () => {
  const { Text } = require('react-native');
  return { __esModule: true, default: () => <Text testID="worker-app">worker</Text> };
});
jest.mock('../src/screens/LoginScreen', () => {
  const { Text } = require('react-native');
  return { __esModule: true, default: () => <Text testID="login-screen">login</Text> };
});

function wrap(user: LoginResUserRes | null) {
  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!user,
        user,
        jwtToken: user ? 't' : null,
        login: async () => {},
        logout: async () => {},
      }}
    >
      <AppRoot />
    </AuthContext.Provider>
  );
}

describe('AppRoot routing', () => {
  it('detects manager roles', () => {
    expect(isManager('OWNER')).toBe(true);
    expect(isManager('ADMIN')).toBe(true);
    expect(isManager('WORKER')).toBe(false);
  });

  it('shows login when logged out', () => {
    const { getByTestId } = render(wrap(null));
    expect(getByTestId('login-screen')).toBeTruthy();
  });

  it('routes OWNER to OwnerApp', () => {
    const { getByTestId } = render(
      wrap({
        email: 'o@t.com',
        name: 'O',
        phone: '1',
        role: 'OWNER',
        userId: '1',
      }),
    );
    expect(getByTestId('owner-app')).toBeTruthy();
  });

  it('routes WORKER to WorkerApp', () => {
    const { getByTestId } = render(
      wrap({
        email: 'w@t.com',
        name: 'W',
        phone: '1',
        role: 'WORKER',
        userId: '2',
      }),
    );
    expect(getByTestId('worker-app')).toBeTruthy();
  });

  it('shows customer stub for CUSTOMER', () => {
    const { getByTestId } = render(
      wrap({
        email: 'c@t.com',
        name: 'C',
        phone: '1',
        role: 'CUSTOMER',
        userId: '3',
      }),
    );
    expect(getByTestId('customer-stub')).toBeTruthy();
  });
});
