import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../src/components/ui/Button';
import { colors, spacing, fonts, fontSize } from '../../src/theme';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Brand section */}
        <View style={styles.hero}>
          <Text style={styles.sigil}>𖤐</Text>
          <Text style={styles.title}>LUCIFER</Text>
          <Text style={styles.tagline}>ENTER THE VOID</Text>
        </View>

        {/* Feature pills */}
        <View style={styles.features}>
          {['End-to-end encrypted', 'Zero knowledge', 'No data collection'].map(f => (
            <View key={f} style={styles.pill}>
              <Text style={styles.pillText}>{f}</Text>
            </View>
          ))}
        </View>

        {/* CTA buttons */}
        <View style={styles.actions}>
          <Button
            title="CREATE ACCOUNT"
            size="lg"
            onPress={() => router.push('/(auth)/register')}
            style={styles.primaryBtn}
          />
          <Button
            title="SIGN IN"
            variant="ghost"
            size="lg"
            onPress={() => router.push('/(auth)/login')}
            style={styles.ghostBtn}
          />
        </View>

        <Text style={styles.disclaimer}>
          Your messages. Your keys. Your privacy.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background.primary },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
  },
  hero: { alignItems: 'center', gap: spacing.md },
  sigil: {
    fontSize: 80,
    color: colors.brand.ember,
    textShadowColor: colors.brand.glow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.hero,
    color: colors.text.primary,
    letterSpacing: fontSize.hero * 0.2,
    textShadowColor: colors.brand.ember,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  tagline: {
    fontFamily: fonts.subheading,
    fontSize: fontSize.sm,
    color: colors.brand.hellfire,
    letterSpacing: 6,
    marginTop: -spacing.sm,
  },
  features: { gap: spacing.sm, alignItems: 'center' },
  pill: {
    borderWidth: 1,
    borderColor: colors.border.glass,
    borderRadius: 99,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    backgroundColor: 'rgba(196,30,58,0.06)',
  },
  pillText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.text.secondary,
  },
  actions: { width: '100%', gap: spacing.md },
  primaryBtn: { width: '100%' },
  ghostBtn: { width: '100%' },
  disclaimer: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.text.muted,
    textAlign: 'center',
  },
});
