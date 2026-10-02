import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Formik } from 'formik';
import * as Yup from 'yup';

import MtInput from '@/components/MtInput';
import MtButton from '@/components/MtButton';
import { COLORS } from 'const/colors';
import { API_ENDPOINTS } from 'const/appConfig';
import { createUser, listUsers } from '@/service/userService';

const schema = Yup.object().shape({
  name: Yup.string().required('Required'),
  email: Yup.string().email().required('Required'),
  phone: Yup.string().required('Required'),
  password: Yup.string().min(4).required('Required'),
});

type Mode = 'CUSTOMER' | 'WORKER' | 'ADMIN';

const endpoints: Record<Mode, { create: string; list: string; title: string }> = {
  CUSTOMER: {
    create: API_ENDPOINTS.createCustomer,
    list: API_ENDPOINTS.listCustomers,
    title: 'Customers',
  },
  WORKER: {
    create: API_ENDPOINTS.createWorker,
    list: API_ENDPOINTS.listWorkers,
    title: 'Workers',
  },
  ADMIN: {
    create: API_ENDPOINTS.createAdmin,
    list: API_ENDPOINTS.listAdmins,
    title: 'Admins / Owners',
  },
};

export default function UsersScreen() {
  const [mode, setMode] = useState<Mode>('CUSTOMER');
  const [users, setUsers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await listUsers(endpoints[mode].list);
      setUsers(Array.isArray(data) ? data : []);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to load users');
    }
  }, [mode]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {(['CUSTOMER', 'WORKER', 'ADMIN'] as Mode[]).map((m) => (
          <TouchableOpacity
            key={m}
            style={[styles.tab, mode === m && styles.tabActive]}
            onPress={() => {
              setMode(m);
              setShowForm(false);
            }}
          >
            <Text style={mode === m ? styles.tabTextActive : styles.tabText}>{m}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <MtButton
        title={showForm ? 'Show List' : `Add ${mode}`}
        onPress={() => setShowForm((v) => !v)}
      />

      {showForm ? (
        <Formik
          initialValues={{ name: '', email: '', phone: '', password: '' }}
          validationSchema={schema}
          onSubmit={async (values, { resetForm }) => {
            try {
              await createUser(endpoints[mode].create, values);
              Alert.alert('Success', `${mode} created`);
              resetForm();
              setShowForm(false);
              load();
            } catch (e: any) {
              Alert.alert('Error', e?.response?.data?.message || e?.message || 'Create failed');
            }
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <View style={{ padding: 12, width: '100%' }}>
              <MtInput
                placeholder="Name"
                value={values.name}
                onChangeText={handleChange('name')}
                onBlur={handleBlur('name')}
                showError
                touched={touched.name}
                errors={errors.name}
                style={{ backgroundColor: COLORS.background }}
              />
              <MtInput
                placeholder="Email"
                value={values.email}
                onChangeText={handleChange('email')}
                onBlur={handleBlur('email')}
                showError
                touched={touched.email}
                errors={errors.email}
                style={{ backgroundColor: COLORS.background }}
              />
              <MtInput
                placeholder="Phone"
                value={values.phone}
                onChangeText={handleChange('phone')}
                onBlur={handleBlur('phone')}
                showError
                touched={touched.phone}
                errors={errors.phone}
                style={{ backgroundColor: COLORS.background }}
              />
              <MtInput
                placeholder="Password"
                value={values.password}
                onChangeText={handleChange('password')}
                onBlur={handleBlur('password')}
                showError
                touched={touched.password}
                errors={errors.password}
                secureTextEntry
                style={{ backgroundColor: COLORS.background }}
              />
              <MtButton title="Save" onPress={handleSubmit} />
            </View>
          )}
        </Formik>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.userId}
          style={{ width: '100%' }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.name}>{item.name}</Text>
              <Text>{item.email}</Text>
              <Text>{item.phone}</Text>
              <Text>{item.role}</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={{ padding: 16 }}>No users yet</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.accent, padding: 12 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabText: { color: COLORS.textPrimary, fontWeight: '600', fontSize: 12 },
  tabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabTextActive: { color: '#fff', fontWeight: '600', fontSize: 12 },
  card: {
    backgroundColor: COLORS.background,
    padding: 14,
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  name: { fontWeight: '700', fontSize: 16, color: COLORS.textPrimary },
});
