import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import MtButton from '@/components/MtButton';
import { COLORS } from 'const/colors';
import { getOrder, getOrderInvoice, getOrderJobs } from '@/service/orderService';

export default function OrderDetail({ route, navigation }) {
  const { orderId } = route.params;
  const [order, setOrder] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([getOrder(orderId), getOrderJobs(orderId)])
        .then(([o, j]) => {
          setOrder(o);
          setJobs(Array.isArray(j) ? j : []);
        })
        .catch((e) => Alert.alert('Error', e?.message || 'Failed'));
    }, [orderId]),
  );

  if (!order) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>{order.shopOrderId}</Text>
      <Text>Customer: {order.customer?.name}</Text>
      <Text>Status: {order.status}</Text>
      <Text>Delivery: {order.deliveryDate || 'N/A'}</Text>
      <Text>Subtotal: ₹{order.subtotal}</Text>
      <Text>Customization: ₹{order.totalCustomizationCharge}</Text>
      <Text style={styles.total}>Grand Total: ₹{order.grandTotal}</Text>

      <Text style={styles.section}>Items</Text>
      {order.items?.map((item: any) => (
        <View key={item.orderItemId} style={styles.card}>
          <Text style={styles.name}>
            {item.productName} × {item.quantity}
          </Text>
          <Text>
            {item.productKind} — {item.status}
          </Text>
          <Text>Line: ₹{item.lineTotal}</Text>
          {item.measurements?.map((m: any) => (
            <Text key={m.fieldKey}>
              {m.label}: {m.value} {m.unit || ''}
            </Text>
          ))}
        </View>
      ))}

      {jobs.length > 0 && (
        <>
          <Text style={styles.section}>Workflow Jobs</Text>
          {jobs.map((job) => (
            <View key={job.jobId} style={styles.card}>
              <Text>
                {job.stageName} — {job.status}
              </Text>
              <Text>
                Worker: {job.workerName || 'Unassigned'}
              </Text>
            </View>
          ))}
        </>
      )}

      <MtButton
        title="View Invoice"
        onPress={async () => {
          try {
            const invoice = await getOrderInvoice(orderId);
            navigation.navigate('InvoiceDetail', { invoiceNumber: invoice.invoiceNumber });
          } catch (e: any) {
            Alert.alert('Error', e?.message || 'Invoice missing');
          }
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.accent },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  total: {
    fontSize: 18,
    fontWeight: '700',
    marginVertical: 8,
    color: COLORS.primary,
  },
  section: {
    marginTop: 16,
    fontWeight: '700',
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  card: {
    backgroundColor: COLORS.background,
    padding: 14,
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  name: { fontWeight: '700', color: COLORS.textPrimary },
});
