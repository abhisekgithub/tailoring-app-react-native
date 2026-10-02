import { useCallback, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { COLORS } from 'const/colors';
import { getInvoice, listInvoices } from '@/service/orderService';

export function InvoicesList({ navigation }) {
  const [invoices, setInvoices] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      listInvoices()
        .then((data) => setInvoices(Array.isArray(data) ? data : []))
        .catch((e) => Alert.alert('Error', e?.message || 'Failed'));
    }, []),
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={invoices}
        keyExtractor={(item) => item.invoiceNumber}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              navigation.navigate('InvoiceDetail', { invoiceNumber: item.invoiceNumber })
            }
          >
            <Text style={styles.title}>{item.shopInvoiceId || item.invoiceNumber}</Text>
            <Text>{item.customerName}</Text>
            <Text>Total: ₹{item.grandTotal}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={{ padding: 16 }}>No invoices</Text>}
      />
    </View>
  );
}

export function InvoiceDetail({ route }) {
  const { invoiceNumber } = route.params;
  const [invoice, setInvoice] = useState<any>(null);

  useFocusEffect(
    useCallback(() => {
      getInvoice(invoiceNumber)
        .then(setInvoice)
        .catch((e) => Alert.alert('Error', e?.message || 'Failed'));
    }, [invoiceNumber]),
  );

  if (!invoice) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.shop}>Malakar Tailor</Text>
      <Text style={styles.title}>INVOICE</Text>
      <Text>{invoice.shopInvoiceId}</Text>
      <Text>No: {invoice.invoiceNumber}</Text>
      <Text>Customer: {invoice.customerName}</Text>
      <Text>{invoice.customerPhone}</Text>
      <Text>{invoice.customerEmail}</Text>
      <Text>Delivery: {invoice.deliveryDate || 'N/A'}</Text>
      {invoice.items?.map((item: any) => (
        <View key={item.orderItemId} style={styles.card}>
          <Text style={styles.name}>
            {item.productName} × {item.quantity}
          </Text>
          <Text>Base ₹{item.basePrice}</Text>
          <Text>Customization ₹{item.customizationCharge}</Text>
          <Text>Line ₹{item.lineTotal}</Text>
        </View>
      ))}
      <Text>Subtotal: ₹{invoice.subtotal}</Text>
      <Text>Customization: ₹{invoice.totalCustomizationCharge}</Text>
      <Text style={styles.total}>Grand Total: ₹{invoice.grandTotal}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.accent },
  card: {
    backgroundColor: COLORS.background,
    marginHorizontal: 12,
    marginVertical: 6,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  title: { fontWeight: '700', fontSize: 16, color: COLORS.textPrimary },
  shop: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
    color: COLORS.primary,
  },
  name: { fontWeight: '700', color: COLORS.textPrimary },
  total: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 12,
    color: COLORS.primary,
  },
});
