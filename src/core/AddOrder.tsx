import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';

import MtInput from '@/components/MtInput';
import MtButton from '@/components/MtButton';
import { COLORS } from 'const/colors';
import { API_ENDPOINTS } from 'const/appConfig';
import { listUsers } from '@/service/userService';
import { listProducts } from '@/service/productService';
import { createOrder } from '@/service/orderService';

type LineItem = {
  productId: string;
  productName: string;
  productKind: string;
  basePrice: number;
  quantity: string;
  customizationCharge: string;
  measurementFields: any[];
  measurements: Record<string, string>;
};

export default function AddOrder({ navigation }) {
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [deliveryDate, setDeliveryDate] = useState(new Date());
  const [showDate, setShowDate] = useState(false);
  const [items, setItems] = useState<LineItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([
        listUsers(API_ENDPOINTS.listCustomers),
        listProducts(),
      ]).then(([c, p]) => {
        setCustomers(Array.isArray(c) ? c : []);
        setProducts(Array.isArray(p) ? p : []);
      });
    }, []),
  );

  const total = items.reduce((sum, item) => {
    const qty = Number(item.quantity) || 1;
    const charge = Number(item.customizationCharge) || 0;
    return sum + item.basePrice * qty + charge;
  }, 0);

  function addProduct(product: any) {
    setItems((prev) => [
      ...prev,
      {
        productId: product.productId,
        productName: product.name,
        productKind: product.productKind || 'READY_MADE',
        basePrice: Number(product.price),
        quantity: '1',
        customizationCharge: '0',
        measurementFields: product.measurementFields || [],
        measurements: {},
      },
    ]);
  }

  async function submit() {
    if (!customerId) {
      Alert.alert('Validation', 'Select a customer');
      return;
    }
    if (items.length === 0) {
      Alert.alert('Validation', 'Add at least one product');
      return;
    }
    try {
      const payload = {
        customerId,
        deliveryDate: deliveryDate.toISOString().slice(0, 10),
        items: items.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity) || 1,
          customizationCharge: Number(item.customizationCharge) || 0,
          measurements: Object.entries(item.measurements).map(([fieldKey, value]) => ({
            fieldKey,
            value,
          })),
        })),
      };
      const order = await createOrder(payload);
      Alert.alert('Order placed', `Invoice: ${order?.invoiceNumber || 'created'}`);
      navigation?.navigate?.('OrdersList');
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || e?.message || 'Failed');
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.label}>Customer</Text>
      <Dropdown
        data={customers.map((c) => ({ value: c.userId, label: `${c.name} (${c.phone})` }))}
        labelField="label"
        valueField="value"
        value={customerId}
        onChange={(item) => setCustomerId(item.value)}
        style={styles.dropdown}
      />

      <Text style={styles.label}>Delivery Date</Text>
      <MtButton title={deliveryDate.toDateString()} onPress={() => setShowDate(true)} />
      {showDate && (
        <DateTimePicker
          value={deliveryDate}
          mode="date"
          onChange={(_, date) => {
            setShowDate(false);
            if (date) setDeliveryDate(date);
          }}
        />
      )}

      <Text style={styles.label}>Add products to this order</Text>
      <Text style={styles.hint}>
        You can add ready-made and custom products together in the same order.
        Custom lines will ask for measurements.
      </Text>
      <Dropdown
        data={products.map((p) => ({
          value: p.productId,
          label: `${p.name} — ₹${p.price} (${p.productKind || 'READY_MADE'})`,
          raw: p,
        }))}
        labelField="label"
        valueField="value"
        placeholder="Select product to add"
        onChange={(item) => addProduct(item.raw)}
        style={styles.dropdown}
      />

      {items.length > 0 && (
        <Text style={styles.mixSummary}>
          Cart: {items.filter((i) => i.productKind === 'READY_MADE').length}{' '}
          ready-made ·{' '}
          {items.filter((i) => i.productKind === 'CUSTOM').length} custom
        </Text>
      )}

      {items.map((item, idx) => (
        <View key={`${item.productId}-${idx}`} style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.name}>{item.productName}</Text>
            <TouchableOpacity onPress={() => setItems((prev) => prev.filter((_, i) => i !== idx))}>
              <Text style={{ color: COLORS.error }}>Remove</Text>
            </TouchableOpacity>
          </View>
          <Text>Base ₹{item.basePrice}</Text>
          <MtInput
            placeholder="Qty"
            value={item.quantity}
            keyboardType="number-pad"
            onChangeText={(t) => {
              const next = [...items];
              next[idx] = { ...item, quantity: t };
              setItems(next);
            }}
            style={{ backgroundColor: COLORS.background }}
          />
          <MtInput
            placeholder="Customization charge"
            value={item.customizationCharge}
            keyboardType="decimal-pad"
            onChangeText={(t) => {
              const next = [...items];
              next[idx] = { ...item, customizationCharge: t };
              setItems(next);
            }}
            style={{ backgroundColor: COLORS.background }}
          />
          {item.productKind === 'CUSTOM' &&
            item.measurementFields.map((field: any) => (
              <MtInput
                key={field.fieldKey}
                placeholder={`${field.label}${field.unit ? ` (${field.unit})` : ''}`}
                value={item.measurements[field.fieldKey] || ''}
                onChangeText={(t) => {
                  const next = [...items];
                  next[idx] = {
                    ...item,
                    measurements: { ...item.measurements, [field.fieldKey]: t },
                  };
                  setItems(next);
                }}
                style={{ backgroundColor: COLORS.background }}
              />
            ))}
        </View>
      ))}

      <Text style={styles.total}>Total: ₹{total.toFixed(2)}</Text>
      <MtButton title="Place Order" onPress={submit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.accent },
  label: {
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 6,
    color: COLORS.textPrimary,
  },
  hint: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: 8,
    lineHeight: 18,
  },
  mixSummary: {
    marginTop: 10,
    marginBottom: 4,
    color: COLORS.highlight,
    fontWeight: '600',
    fontSize: 13,
  },
  dropdown: {
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  card: {
    backgroundColor: COLORS.background,
    padding: 14,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontWeight: '700', color: COLORS.textPrimary },
  total: {
    fontSize: 18,
    fontWeight: '800',
    marginVertical: 16,
    color: COLORS.primary,
  },
});
