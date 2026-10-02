import { Text, View, StyleSheet } from 'react-native';
import { useState } from 'react';
import * as Yup from 'yup';
import { Formik } from 'formik';
import { Alert } from 'react-native';

import { COLORS } from 'const/colors';
import { API_ENDPOINTS } from 'const/appConfig';
import { createUser } from '@/service/userService';
import MtInput from '../components/MtInput';
import MtButton from '../components/MtButton';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 16,
  },
  heading: {
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 20,
    marginBottom: 12,
  },
});

const initialValues = {
  name: '',
  email: '',
  password: '',
  phone: '',
};

const validationSchema = Yup.object().shape({
  name: Yup.string().required('Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  password: Yup.string().required('Password is required'),
  phone: Yup.string().required('Phone number is required'),
});

export default function AddWorker({ navigation }) {
  async function handleSubmit(values: typeof initialValues) {
    try {
      await createUser(API_ENDPOINTS.createWorker, values);
      Alert.alert('Success', 'Worker created');
      navigation?.navigate?.('Users');
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || e?.message || 'Failed');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Add Worker</Text>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({
          handleBlur,
          handleChange,
          handleSubmit,
          values,
          errors,
          touched,
        }) => (
          <View style={{ width: '100%' }}>
            <MtInput
              placeholder="Full Name"
              onChangeText={handleChange('name')}
              value={values.name}
              autoCapitalize="words"
              style={{ backgroundColor: COLORS.background }}
              onBlur={handleBlur('name')}
              showError
              touched={touched.name}
              errors={errors.name}
            />
            <MtInput
              placeholder="Email"
              onChangeText={handleChange('email')}
              value={values.email}
              style={{ backgroundColor: COLORS.background }}
              onBlur={handleBlur('email')}
              showError
              touched={touched.email}
              errors={errors.email}
            />
            <MtInput
              placeholder="Phone"
              onChangeText={handleChange('phone')}
              value={values.phone}
              style={{ backgroundColor: COLORS.background }}
              onBlur={handleBlur('phone')}
              showError
              touched={touched.phone}
              errors={errors.phone}
            />
            <MtInput
              placeholder="Password"
              onChangeText={handleChange('password')}
              value={values.password}
              style={{ backgroundColor: COLORS.background }}
              onBlur={handleBlur('password')}
              showError
              secureTextEntry
              touched={touched.password}
              errors={errors.password}
            />
            <MtButton title="Cancel" onPress={() => navigation?.goBack?.()} />
            <MtButton title="Add Worker" onPress={handleSubmit} />
          </View>
        )}
      </Formik>
    </View>
  );
}
