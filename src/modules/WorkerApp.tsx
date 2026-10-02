import { useCallback, useContext, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';

import MtButton from '@/components/MtButton';
import { COLORS } from 'const/colors';
import { AuthContext } from '@/store/auth.store';
import { completeJob, myJobs, startJob } from '@/service/workflowService';

function WorkerQueue() {
  const [jobs, setJobs] = useState<any[]>([]);
  const auth = useContext(AuthContext);

  const load = useCallback(() => {
    myJobs()
      .then((data) => setJobs(Array.isArray(data) ? data : []))
      .catch((e) => Alert.alert('Error', e?.message || 'Failed'));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Queue</Text>
      <FlatList
        data={jobs}
        keyExtractor={(item) => String(item.jobId)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.productName}</Text>
            <Text>
              Stage: {item.stageName} ({item.status})
            </Text>
            <Text>Order: {item.orderId}</Text>
            {item.status === 'QUEUED' && (
              <MtButton
                title="Start"
                onPress={async () => {
                  try {
                    await startJob(item.jobId);
                    load();
                  } catch (e: any) {
                    Alert.alert('Error', e?.response?.data?.message || e?.message);
                  }
                }}
              />
            )}
            {(item.status === 'QUEUED' || item.status === 'IN_PROGRESS') && (
              <MtButton
                title="Mark Done"
                onPress={async () => {
                  try {
                    await completeJob(item.jobId);
                    load();
                  } catch (e: any) {
                    Alert.alert('Error', e?.response?.data?.message || e?.message);
                  }
                }}
              />
            )}
          </View>
        )}
        ListEmptyComponent={<Text style={{ padding: 16 }}>No jobs in queue</Text>}
      />
      <MtButton title="Logout" onPress={() => auth.logout()} />
    </View>
  );
}

const Stack = createNativeStackNavigator();

export default function WorkerApp() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="WorkerQueue" component={WorkerQueue} options={{ title: 'Worker Queue' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.accent, padding: 12 },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 12,
    color: COLORS.primary,
  },
  card: {
    backgroundColor: COLORS.background,
    padding: 16,
    borderRadius: 12,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { fontWeight: '700', fontSize: 16, color: COLORS.textPrimary, marginBottom: 4 },
});
