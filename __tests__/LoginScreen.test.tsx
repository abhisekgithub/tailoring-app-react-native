import React from 'react';
import { Alert } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';

import LoginScreen from '@/screens/LoginScreen';
import { AuthContext } from '@/store/auth.store';
import loginWithCredentials from '@/auth/auth-lib';

jest.mock('@/auth/auth-lib');

const mockedLogin = loginWithCredentials as jest.MockedFunction<
  typeof loginWithCredentials
>;

describe('LoginScreen', () => {
  const login = jest.fn();
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    alertSpy.mockRestore();
  });

  function renderScreen() {
    return render(
      <AuthContext.Provider
        value={{
          isAuthenticated: false,
          user: null,
          jwtToken: null,
          login,
          logout: async () => {},
        }}
      >
        <LoginScreen />
      </AuthContext.Provider>,
    );
  }

  it('renders brand and form controls', () => {
    const { getByText, getByTestId } = renderScreen();
    expect(getByText('Malakar Tailor')).toBeTruthy();
    expect(getByTestId('login-email')).toBeTruthy();
    expect(getByTestId('login-password')).toBeTruthy();
    expect(getByTestId('login-submit')).toBeTruthy();
  });

  it('calls auth login on successful credentials', async () => {
    mockedLogin.mockResolvedValue({
      jwtToken: 't',
      userRes: {
        email: 'a@b.com',
        name: 'A',
        phone: '1',
        role: 'OWNER',
        userId: '1',
      },
    });
    const { getByTestId } = renderScreen();
    fireEvent.changeText(getByTestId('login-email'), 'a@b.com');
    fireEvent.changeText(getByTestId('login-password'), 'password1');
    fireEvent.press(getByTestId('login-submit'));
    await waitFor(() => expect(login).toHaveBeenCalled());
  });

  it('alerts when login fails', async () => {
    mockedLogin.mockRejectedValue(new Error('nope'));
    const { getByTestId } = renderScreen();
    fireEvent.changeText(getByTestId('login-email'), 'a@b.com');
    fireEvent.changeText(getByTestId('login-password'), 'bad');
    fireEvent.press(getByTestId('login-submit'));
    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith(
        'Login Failed',
        'Invalid email or password',
      ),
    );
  });

  it('explains forgot password flow', () => {
    const { getByTestId } = renderScreen();
    fireEvent.press(getByTestId('forgot-password'));
    expect(Alert.alert).toHaveBeenCalledWith(
      'Reset password',
      expect.stringContaining('shop owner'),
    );
  });
});
