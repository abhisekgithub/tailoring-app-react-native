import { TextInput, StyleSheet, TextInputProps, Text, View } from 'react-native';

import { BORDER_RADIUS, BORDER_WIDTH, MARGINS } from '../../const/styling';
import { COLORS } from '../../const/colors';

export interface MtInputProps extends TextInputProps {
  style?: object;
  showError?: boolean | undefined;
  errors?: string | undefined;
  touched?: boolean | undefined;
}

const MtInput = ({
  showError,
  errors,
  touched,
  ...textInputProps
}: MtInputProps) => {
  const hasError = showError && touched && errors;
  return (
    <View style={styles.wrap}>
      <TextInput
        {...textInputProps}
        placeholderTextColor={COLORS.muted}
        style={[
          styles.inputStyle,
          hasError && styles.inputError,
          textInputProps.style && textInputProps.style,
        ]}
        returnKeyType={textInputProps.returnKeyType || 'done'}
      />
      {hasError ? <Text style={styles.error}>{errors}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
  inputStyle: {
    marginVertical: MARGINS.S,
    minWidth: 250,
    width: '100%',
    borderWidth: BORDER_WIDTH.thin,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.medium,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: COLORS.background,
    color: COLORS.textPrimary,
    fontSize: 15,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  error: {
    color: COLORS.error,
    marginTop: -2,
    marginBottom: MARGINS.XS,
    fontSize: 12,
  },
});

export default MtInput;
