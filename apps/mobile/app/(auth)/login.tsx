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

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuthStore();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!identifier.trim() || !password) return;
    clearError();
    await login(identifier.trim(), password);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.sigil}>𖤐</Text>
            <Text style={styles.title}>WELCOME BACK</Text>
            <Text style={styles.subtitle}>The void remembers you</Text>
          </View>

          {/* Form card */}
          <View style={styles.card}>
            {error ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Input
              label="USERNAME OR EMAIL"
              value={identifier}
              onChangeText={setIdentifier}
              placeholder="your_username"
              autoCapitalize="none"
              autoComplete="username"
              keyboardType="default"
              containerStyle={styles.field}
            />

            <Input
              label="PASSWORD"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
              secureToggle
              autoComplete="password"
              onSubmitEditing={handleLogin}
              containerStyle={styles.field}
            />

            <Button
              title="ENTER HELL"
              onPress={handleLogin}
              loading={isLoading}
              disabled={!identifier.trim() || !password}
              size="lg"
              style={styles.submitBtn}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>No account yet? </Text>
            <TouchableOpacity onPress={() => router.replace('/(auth)/register')}>
              <Text style={styles.footerLink}>Join the void</Text>
            </TouchableOpacity>
          </View>

          {/* Encryption notice */}
          <View style={styles.encryptionNotice}>
            <Text style={styles.encryptionText}>🔒 End-to-end encrypted · Zero knowledge</Text>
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
    letterSpacing: 1,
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
  field: { gap: spacing.xs },
  submitBtn: { marginTop: spacing.sm },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: { fontFamily: fonts.body, fontSize: fontSize.sm, color: colors.text.secondary },
  footerLink: { fontFamily: fonts.bodySemiBold, fontSize: fontSize.sm, color: colors.brand.ember },
  encryptionNotice: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  encryptionText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.text.muted,
  },
});
