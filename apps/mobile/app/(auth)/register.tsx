import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { useAuthStore } from '../../src/stores/authStore';
import { colors, spacing, fonts, fontSize, radius } from '../../src/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useAuthStore();
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const [validationError, setValidationError] = useState('');

  const handleRegister = async () => {
    setValidationError('');
    clearError();

    if (!username.trim() || !password || !displayName.trim()) {
      setValidationError('Username, display name, and password are required');
      return;
    }
    if (password !== confirm) {
      setValidationError('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setValidationError('Password must be at least 8 characters');
      return;
    }
    if (!/^[a-z0-9_]+$/.test(username)) {
      setValidationError('Username: lowercase letters, numbers, underscores only');
      return;
    }

    await register(username.trim(), password, displayName.trim(), email.trim() || undefined);
  };

  const combinedError = validationError || error;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.sigil}>𖤐</Text>
            <Text style={styles.title}>JOIN THE VOID</Text>
            <Text style={styles.subtitle}>Your keys are generated on your device</Text>
          </View>

          <View style={styles.card}>
            {combinedError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{combinedError}</Text>
              </View>
            ) : null}

            <Input
              label="USERNAME *"
              value={username}
              onChangeText={t => setUsername(t.toLowerCase())}
              placeholder="your_username"
              autoCapitalize="none"
              autoComplete="username-new"
              containerStyle={styles.field}
            />
            <Input
              label="DISPLAY NAME *"
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="How others see you"
              containerStyle={styles.field}
            />
            <Input
              label="EMAIL (OPTIONAL)"
              value={email}
              onChangeText={setEmail}
              placeholder="for account recovery"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              containerStyle={styles.field}
            />
            <Input
              label="PASSWORD *"
              value={password}
              onChangeText={setPassword}
              placeholder="8+ characters"
              secureTextEntry
              secureToggle
              autoComplete="password-new"
              containerStyle={styles.field}
            />
            <Input
              label="CONFIRM PASSWORD *"
              value={confirm}
              onChangeText={setConfirm}
              placeholder="••••••••"
              secureTextEntry
              autoComplete="password-new"
              onSubmitEditing={handleRegister}
              containerStyle={styles.field}
            />

            {/* Key generation notice */}
            <View style={styles.cryptoNotice}>
              <Text style={styles.cryptoText}>
                🔐 A cryptographic key pair will be generated on your device during registration. Your private key never leaves this device.
              </Text>
            </View>

            <Button
              title="GENERATE KEYS & JOIN"
              onPress={handleRegister}
              loading={isLoading}
              size="lg"
              style={styles.submitBtn}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already a member? </Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
              <Text style={styles.footerLink}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background.primary },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  backBtn: { paddingVertical: spacing.md },
  backText: { fontFamily: fonts.body, fontSize: fontSize.md, color: colors.brand.ember },
  header: { alignItems: 'center', marginBottom: spacing.xl, gap: spacing.sm },
  sigil: { fontSize: 48, color: colors.brand.ember },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xxl,
    color: colors.text.primary,
    letterSpacing: 4,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.background.tertiary,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border.glass,
    padding: spacing.xl,
    gap: spacing.md,
  },
  errorBanner: {
    backgroundColor: 'rgba(255,51,51,0.12)',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.status.error,
    padding: spacing.md,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.status.error,
    textAlign: 'center',
  },
  field: {},
  cryptoNotice: {
    backgroundColor: 'rgba(196,30,58,0.08)',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border.glass,
    padding: spacing.md,
  },
  cryptoText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.text.secondary,
    lineHeight: 18,
  },
  submitBtn: { marginTop: spacing.sm },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: { fontFamily: fonts.body, fontSize: fontSize.sm, color: colors.text.secondary },
  footerLink: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.sm, color: colors.brand.ember },
});
