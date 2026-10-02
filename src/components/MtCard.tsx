import { View, StyleSheet, Text } from 'react-native';

import { COLORS } from '../../const/colors';
import { BORDER_RADIUS, SHADOWS } from '../../const/styling';

export interface CardProps {
  title?: string;
  children: React.ReactNode;
  cardConfig?: {
    cardStyle?: object;
    contentStyle?: object;
  };
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.background,
    borderRadius: BORDER_RADIUS.xl,
    padding: 20,
    marginHorizontal: 8,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    width: '92%',
    ...SHADOWS.card,
  },
  title: {
    fontWeight: '700',
    fontSize: 20,
    color: COLORS.textPrimary,
    marginBottom: 12,
    letterSpacing: 0.2,
  },
});

function MtCard({ children, title, cardConfig }: CardProps) {
  return (
    <View style={[styles.card, cardConfig?.cardStyle]}>
      {title ? (
        <Text style={[styles.title, cardConfig?.contentStyle]}>{title}</Text>
      ) : null}
      {children}
    </View>
  );
}

export default MtCard;
