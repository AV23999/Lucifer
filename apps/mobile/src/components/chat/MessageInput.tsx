import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, spacing, radius, fonts, fontSize } from '../../theme';

interface MessageInputProps {
  onSend: (text: string) => void;
  onTypingStart?: () => void;
  onTypingStop?: () => void;
  disabled?: boolean;
}

export function MessageInput({ onSend, onTypingStart, onTypingStop, disabled }: MessageInputProps) {
  const [text, setText] = useState('');
  let typingTimer: ReturnType<typeof setTimeout>;

  const handleChangeText = (t: string) => {
    setText(t);
    clearTimeout(typingTimer);
    if (t.length > 0) {
      onTypingStart?.();
      typingTimer = setTimeout(() => onTypingStop?.(), 2000);
    } else {
      onTypingStop?.();
    }
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSend(trimmed);
    setText('');
    onTypingStop?.();
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={handleChangeText}
        placeholder="Message..."
        placeholderTextColor={colors.text.muted}
        selectionColor={colors.brand.ember}
        multiline
        maxLength={4000}
        editable={!disabled}
      />
      <TouchableOpacity
        onPress={handleSend}
        disabled={!text.trim() || disabled}
        style={[styles.sendBtn, (!text.trim() || disabled) && styles.sendBtnDisabled]}
        activeOpacity={0.7}
      >
        <Text style={styles.sendIcon}>▶</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderTopWidth: 1,
    borderTopColor: colors.border.default,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: colors.background.tertiary,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.text.primary,
  },
  sendBtn: {
    width: 44,
    height: 44,
    backgroundColor: colors.brand.ember,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: colors.brand.ash, opacity: 0.5 },
  sendIcon: { color: colors.text.primary, fontSize: 16 },
});
