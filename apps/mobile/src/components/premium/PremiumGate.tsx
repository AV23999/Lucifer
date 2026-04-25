import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../ui/Button';
import { colors, spacing, radius, fonts, fontSize } from '../../theme';
import { useAuthStore } from '../../stores/authStore';

interface PremiumGateProps {
  feature: string;
  children: React.ReactNode;
}

export function PremiumGate({ feature, children }: PremiumGateProps) {
  const router = useRouter();
  const user = useAuthStore(s => s.user);

  if (user?.isPremium) return <>{children}</>;

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>★</Text>
      <Text style={styles.title}>Premium Feature</Text>
      <Text style={styles.desc}>{feature} is available with Lucifer Premium.</Text>
      <Text style={styles.price}>$15 — One-time. Lifetime access.</Text>
      <Button
        title="Unlock Premium"
        variant="premium"
        onPress={() => router.push('/(app)/settings/premium')}
        style={styles.btn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  icon: {
    fontSize: 48,
    color: colors.premium.gold,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.xl,
    color: colors.text.primary,
  },
  desc: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  price: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.md,
    color: colors.premium.gold,
  },
  btn: { width: '100%', marginTop: spacing.md },
});
