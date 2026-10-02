import { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { COLORS } from 'const/colors';
import { BORDER_RADIUS, SHADOWS } from 'const/styling';
import { listOrders } from '@/service/orderService';

function statusColor(status: string) {
  switch (status) {
    case 'READY':
      return COLORS.success;
    case 'IN_PROGRESS':
      return COLORS.highlight;
    case 'DELIVERED':
      return COLORS.muted;
    case 'CANCELLED':
      return COLORS.error;
    default:
      return COLORS.primarySoft;
  }
}

export default function OrdersList({ navigation }) {
  const [orders, setOrders] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      listOrders()
        .then((data) => setOrders(Array.isArray(data) ? data : []))
        .catch((e) =>
          Alert.alert('Error', e?.message || 'Failed to load orders'),
        );
    }, []),
  );

  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={styles.list}
        data={orders}
        keyExtractor={(item) => item.orderId}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            onPress={() =>
              navigation.navigate('OrderDetail', { orderId: item.orderId })
            }
          >
            <View style={styles.row}>
              <Text style={styles.title}>
                {item.shopOrderId || item.orderId}
              </Text>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: statusColor(item.status) + '22' },
                ]}
              >
                <Text
                  style={[styles.badgeText, { color: statusColor(item.status) }]}
                >
                  {item.status}
                </Text>
              </View>
            </View>
            <Text style={styles.meta}>{item.customer?.name}</Text>
            <View style={styles.row}>
              <Text style={styles.meta}>
                Delivery: {item.deliveryDate || 'N/A'}
              </Text>
              <Text style={styles.amount}>₹{item.grandTotal}</Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No orders yet</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.accent },
  list: { padding: 12, paddingBottom: 24 },
  card: {
    backgroundColor: COLORS.background,
    marginBottom: 10,
    padding: 16,
    borderRadius: BORDER_RADIUS.large,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontWeight: '700',
    fontSize: 16,
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: 8,
  },
  meta: {
    marginTop: 6,
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  amount: {
    marginTop: 6,
    fontWeight: '700',
    color: COLORS.primary,
    fontSize: 15,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  empty: {
    padding: 24,
    textAlign: 'center',
    color: COLORS.textSecondary,
  },
});
