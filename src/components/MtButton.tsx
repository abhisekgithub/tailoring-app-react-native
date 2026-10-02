import { Pressable, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';

import { COLORS } from '../../const/colors';
import { BORDER_RADIUS } from '../../const/styling';

interface ButtonProps {
  title: string;
  onPress: () => void;
  testID?: string;
  buttonConfig?: {
    buttonStyle?: ViewStyle;
    textStyle?: TextStyle;
    flatButton?: boolean;
    variant?: 'primary' | 'secondary' | 'danger';
  };
}

function MtButton({ title, onPress, buttonConfig, testID }: ButtonProps) {
  const variant = buttonConfig?.variant || 'primary';
  const isFlat = buttonConfig?.flatButton;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        isFlat ? styles.flatButton : styles.button,
        !isFlat && variant === 'secondary' && styles.secondaryButton,
        !isFlat && variant === 'danger' && styles.dangerButton,
        pressed && !isFlat && styles.pressed,
        buttonConfig?.buttonStyle,
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          isFlat ? styles.flatButtonText : styles.buttonText,
          !isFlat && variant === 'secondary' && styles.secondaryText,
          buttonConfig?.textStyle,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flatButton: {
    backgroundColor: 'transparent',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  flatButtonText: {
    color: COLORS.highlight,
    fontWeight: '600',
    fontSize: 14,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: BORDER_RADIUS.medium,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  secondaryButton: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dangerButton: {
    backgroundColor: COLORS.error,
  },
  pressed: {
    opacity: 0.88,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.2,
  },
  secondaryText: {
    color: COLORS.textPrimary,
  },
});

export default MtButton;
