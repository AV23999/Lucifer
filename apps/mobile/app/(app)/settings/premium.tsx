import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../../../src/components/ui/Button';
import { paymentsApi } from '../../../src/services/api/payments';
import { useAuthStore } from '../../../src/stores/authStore';
import { colors, spacing, fonts, fontSize, radius } from '../../../src/theme';

const FEATURES = [
  { icon: '⏱', title: 'Disappearing Messages', desc: 'Auto-delete after 30s to 7 days' },
  { icon: '🎨', title: 'Custom Themes', desc: '6 exclusive visual themes' },
  { icon: '👤', title: 'Animated Avatars', desc: 'Custom avatar frames and badges' },
  { icon: '📁', title: 'Large File Sharing', desc: 'Send files up to 2GB, encrypted' },
  { icon: '👻', title: 'Invisible Mode', desc: 'Appear offline while online' },
  { icon: '✏️', title: 'Message Editing', desc: 'Edit sent messages with history' },
  { icon: '🔐', title: 'Two-Factor Auth', desc: 'TOTP for extra login security' },
  { icon: '📱', title: 'Multi-Device', desc: 'Link up to 5 devices' },
];

export default function PremiumScreen() {
  const router = useRouter();
  const user = useAuthStore(s => s.user);
  const [loading, setLoading] = useState(false);

  const handlePurchase = async () => {
    setLoading(true);
    try {
      const res = await paymentsApi.createPaymentIntent();
      if ('alreadyPremium' in res) {
        Alert.alert('Already Premium!', 'You already have lifetime access.');
        return;
      }
      // In a real app, open Stripe payment sheet here with res.clientSecret
      Alert.alert(
        'Payment',
        'Stripe payment sheet would open here. In production, integrate @stripe/stripe-react-native with the client secret.',
        [{ text: 'OK' }]
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to initiate payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>PREMIUM</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroStar}>★</Text>
          <Text style={styles.heroTitle}>LUCIFER PREMIUM</Text>
          <Text style={styles.heroSubtitle}>One payment. Lifetime access. No subscriptions.</Text>
          <View style={styles.priceTag}>
            <Text style={styles.price}>$15</Text>
            <Text style={styles.priceLabel}>one-time, forever</Text>
          </View>
        </View>

        {/* Feature list */}
        <View style={styles.featureList}>
          {FEATURES.map(f => (
            <View key={f.title} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureDesc}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* CTA */}
        <View style={styles.ctaSection}>
          {user?.isPremium ? (
            <View style={styles.alreadyPremium}>
              <Text style={styles.alreadyPremiumIcon}>★</Text>
              <Text style={styles.alreadyPremiumText}>You have lifetime premium access</Text>
            </View>
          ) : (
            <>
              <Button
                title={loading ? 'Processing...' : 'UNLOCK PREMIUM — $15'}
                variant="premium"
                size="lg"
                onPress={handlePurchase}
                loading={loading}
                style={styles.ctaBtn}
              />
              <Text style={styles.ctaNote}>Secure payment via Stripe · No subscription · Yours forever</Text>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background.primary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
    gap: spacing.md,
  },
  backBtn: { padding: spacing.xs },
  backText: { fontSize: 22, color: colors.brand.ember },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xl,
    color: colors.premium.gold,
    letterSpacing: 4,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    gap: spacing.md,
  },
  heroStar: {
    fontSize: 64,
    color: colors.premium.gold,
    textShadowColor: 'rgba(255,215,0,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  heroTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xxl,
    color: colors.text.primary,
    letterSpacing: 4,
  },
  heroSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  priceTag: {
    backgroundColor: colors.premium.goldBg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.premium.gold,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  price: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xxxl,
    color: colors.premium.gold,
  },
  priceLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.premium.goldMuted,
    letterSpacing: 1,
  },
  featureList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.default,
  },
  featureIcon: { fontSize: 24, width: 36 },
  featureContent: { flex: 1 },
  featureTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.text.primary,
  },
  featureDesc: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  ctaSection: { padding: spacing.xl, gap: spacing.md },
  ctaBtn: { width: '100%' },
  ctaNote: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.text.muted,
    textAlign: 'center',
  },
  alreadyPremium: { alignItems: 'center', gap: spacing.md },
  alreadyPremiumIcon: { fontSize: 48, color: colors.premium.gold },
  alreadyPremiumText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.premium.gold,
  },
});
