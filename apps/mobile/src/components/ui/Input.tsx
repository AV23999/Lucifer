import React, { useState } from 'react';
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { colors, spacing, radius, fonts, fontSize } from '../../theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
  secureToggle?: boolean;
}

export function Input({ label, error, containerStyle, secureToggle, secureTextEntry, style, ...props }: InputProps) {
  const [isSecure, setIsSecure] = useState(secureTextEntry ?? false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputWrapper, error ? styles.inputWrapperError : null]}>
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.text.muted}
          selectionColor={colors.brand.ember}
          secureTextEntry={isSecure}
          {...props}
        />
        {secureToggle && (
          <TouchableOpacity onPress={() => setIsSecure(s => !s)} style={styles.eyeBtn}>
            <Text style={styles.eyeText}>{isSecure ? '👁' : '🔒'}</Text>
          </TouchableOpacity>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%' },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
    letterSpacing: 0.3,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.tertiary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  inputWrapperError: { borderColor: colors.status.error },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.text.primary,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    minHeight: 48,
  },
  eyeBtn: {
    paddingHorizontal: spacing.md,
    height: '100%',
    justifyContent: 'center',
  },
  eyeText: { fontSize: 18 },
  error: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.status.error,
    marginTop: spacing.xs,
  },
});
