import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';

import { COLORS } from 'const/colors';
import { BORDER_RADIUS, SHADOWS } from 'const/styling';
import { resolveImageUrl } from 'const/appConfig';

const styles = StyleSheet.create({
  productCard: {
    width: 112,
    height: 132,
    borderRadius: BORDER_RADIUS.large,
    overflow: 'hidden',
    margin: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    ...SHADOWS.card,
  },
  image: {
    width: '100%',
    height: 90,
    backgroundColor: COLORS.secondary,
  },
  nameWrap: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: COLORS.background,
  },
  productName: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});

export default function MtProductCard({
  imageName,
  productName,
}: {
  imageName: string;
  productName: string;
}) {
  const uri = resolveImageUrl(imageName);

  return (
    <View style={styles.productCard} testID="product-card">
      <Image
        source={uri ? { uri } : undefined}
        style={styles.image}
        contentFit="cover"
        transition={200}
        cachePolicy="memory-disk"
      />
      <View style={styles.nameWrap}>
        <Text style={styles.productName} numberOfLines={2} ellipsizeMode="tail">
          {productName}
        </Text>
      </View>
    </View>
  );
}
