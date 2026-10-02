import {
  View,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Alert,
  Text,
  Platform,
  ScrollView,
} from 'react-native';
import { useContext } from 'react';
import { Formik } from 'formik';
import * as Yup from 'yup';

import { AuthContext } from '@/store/auth.store';
import { COLORS } from '../../const/colors';
import MtCard from '../components/MtCard';
import MtInput from '../components/MtInput';
import MtPassword from '../components/MtPassword';
import MtButton from '../components/MtButton';
import loginWithCredentials from '../auth/auth-lib';

const loginFormInitialValues = {
  email: '',
  password: '',
};

const loginFormValidationSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Email is required'),
  password: Yup.string().required('Password is required'),
});

function LoginScreen() {
  const authCtx = useContext(AuthContext);

  async function handleLogin(values: typeof loginFormInitialValues) {
    try {
      const loginData = await loginWithCredentials(
        values.email,
        values.password,
      );
      if (loginData.jwtToken) {
        authCtx.login(loginData);
      } else {
        Alert.alert('Login Failed', 'Invalid email or password');
      }
    } catch {
      Alert.alert('Login Failed', 'Invalid email or password');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandBlock}>
          <Image
            source={require('../../assets/Logo.png')}
            style={styles.logo}
          />
          <Text style={styles.brand}>Malakar Tailor</Text>
          <Text style={styles.tagline}>Shop management</Text>
        </View>

        <Formik
          initialValues={loginFormInitialValues}
          onSubmit={handleLogin}
          validationSchema={loginFormValidationSchema}
        >
          {({
            touched,
            handleChange,
            handleBlur,
            handleSubmit,
            values,
            errors,
          }) => (
            <MtCard title="Sign in">
              <Text style={styles.helper}>
                Sign in with your owner, admin, or worker account.
              </Text>
              <MtInput
                placeholder="Email"
                onChangeText={handleChange('email')}
                value={values.email}
                keyboardType="email-address"
                autoCapitalize="none"
                onBlur={handleBlur('email')}
                showError
                touched={touched.email}
                errors={errors.email}
                testID="login-email"
              />
              <MtPassword
                placeholder="Password"
                onChangeText={handleChange('password')}
                value={values.password}
                autoCapitalize="none"
                onBlur={handleBlur('password')}
                showError
                touched={touched.password}
                errors={errors.password}
                testID="login-password"
              />
              <View style={styles.actions}>
                <MtButton
                  title="Forgot password"
                  onPress={() =>
                    Alert.alert(
                      'Reset password',
                      'Ask your shop owner or admin to reset your password.',
                    )
                  }
                  buttonConfig={{ flatButton: true }}
                  testID="forgot-password"
                />
                <MtButton
                  title="Login"
                  onPress={handleSubmit}
                  testID="login-submit"
                />
              </View>
            </MtCard>
          )}
        </Formik>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.accent,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 16,
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  brand: {
    marginTop: 14,
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.3,
  },
  tagline: {
    marginTop: 4,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  helper: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    gap: 12,
  },
});

export default LoginScreen;
