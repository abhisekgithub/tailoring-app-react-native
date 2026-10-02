import { TextInput, StyleSheet, Pressable, Text, View } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

import { BORDER_RADIUS, BORDER_WIDTH, MARGINS } from '../../const/styling';
import { COLORS } from '../../const/colors';
import { MtInputProps } from './MtInput';

const MtPassword = ({
  style,
  showError,
  errors,
  touched,
  ...textInputProps
}: MtInputProps) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const hasError = showError && touched && errors;

  return (
    <View style={styles.wrap}>
      <View style={[styles.passwordContainer, hasError && styles.inputError]}>
        <TextInput
          secureTextEntry={!isPasswordVisible}
          {...textInputProps}
          placeholderTextColor={COLORS.muted}
          style={[styles.inputStyle, style && style]}
        />
        <Pressable
          onPress={() => setIsPasswordVisible((v) => !v)}
          style={styles.eye}
          hitSlop={8}
        >
          <Ionicons
            name={isPasswordVisible ? 'eye' : 'eye-off'}
            size={20}
            color={COLORS.muted}
          />
        </Pressable>
      </View>
      {hasError ? <Text style={styles.error}>{errors}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: BORDER_WIDTH.thin,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.medium,
    marginVertical: MARGINS.S,
    backgroundColor: COLORS.background,
    paddingHorizontal: 10,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  inputStyle: {
    flex: 1,
    minWidth: 200,
    paddingVertical: 12,
    paddingHorizontal: 4,
    color: COLORS.textPrimary,
    fontSize: 15,
  },
  eye: {
    padding: 6,
  },
  error: {
    color: COLORS.error,
    fontSize: 12,
    marginBottom: MARGINS.XS,
  },
});

export default MtPassword;
