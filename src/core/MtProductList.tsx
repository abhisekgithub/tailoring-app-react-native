import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import MtProductCard from '@/components/MtProductCard';
import MtButton from '@/components/MtButton';
import { listProducts } from '@/service/productService';
import { COLORS } from 'const/colors';
import { BORDER_RADIUS, SHADOWS } from 'const/styling';

export default function MtProductList({ navigation }) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(() => {
    setLoading(true);
    setError(null);
    listProducts()
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => {
        setProducts([]);
        setError('Could not load products. Pull to retry.');
      })
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts]),
  );

  return (
    <View style={styles.root} testID="product-list">
      <View style={styles.headerRow}>
        <Text style={styles.subtitle}>
          Tap a product to edit. Mix ready-made and custom items in one order.
        </Text>
        <MtButton
          title="Add Product"
          onPress={() => navigation.navigate('AddProduct')}
          testID="add-product"
        />
      </View>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={COLORS.primary} />
      ) : error ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>{error}</Text>
          <MtButton title="Retry" onPress={loadProducts} testID="products-retry" />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No products available.</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) =>
            String(item.shopProductId || item.productId || item.name)
          }
          contentContainerStyle={styles.container}
          initialNumToRender={8}
          windowSize={7}
          renderItem={({ item: product }) => (
            <TouchableOpacity
              style={styles.item}
              activeOpacity={0.85}
              testID={`product-row-${product.productId}`}
              onPress={() =>
                navigation.navigate('EditProduct', {
                  productId: product.productId,
                })
              }
            >
              <MtProductCard
                productName={product.name}
                imageName={product.image}
              />
              <View style={styles.meta}>
                <Text style={styles.name}>{product.name}</Text>
                <Text style={styles.kind}>
                  {product.productKind || 'READY_MADE'} · ₹{product.price}
                </Text>
                <Text style={styles.editHint}>Tap to edit</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.accent },
  headerRow: {
    padding: 12,
    gap: 10,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  container: {
    padding: 8,
    paddingBottom: 28,
  },
  loader: { marginTop: 40 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.large,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    paddingRight: 12,
    ...SHADOWS.card,
  },
  meta: { flex: 1, paddingVertical: 8 },
  name: {
    fontWeight: '700',
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  kind: {
    marginTop: 4,
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  editHint: {
    marginTop: 8,
    color: COLORS.highlight,
    fontSize: 12,
    fontWeight: '600',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  emptyText: { color: COLORS.textSecondary, textAlign: 'center' },
});
