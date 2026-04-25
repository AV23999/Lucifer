import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, fonts, fontSize, radius } from '../../../src/theme';
import { useAuthStore } from '../../../src/stores/authStore';

interface SettingRow {
  icon: string;
  label: string;
  sublabel?: string;
  route?: string;
  onPress?: () => void;
  premium?: boolean;
}

export default function SettingsScreen() {
  const router = useRouter();
  const user = useAuthStore(s => s.user);

  const rows: SettingRow[] = [
    { icon: '🔒', label: 'Security & Privacy', sublabel: 'Biometrics, devices, sessions', route: '/(app)/settings/security' },
    { icon: '★', label: 'Premium', sublabel: user?.isPremium ? 'Active — Lifetime' : 'Unlock all features for $15', route: '/(app)/settings/premium' },
    { icon: '🎨', label: 'Appearance', sublabel: 'Themes and display', route: '/(app)/settings/premium', premium: !user?.isPremium },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>SETTINGS</Text>
      </View>
      <ScrollView>
        {rows.map(row => (
          <TouchableOpacity
            key={row.label}
            style={styles.row}
            onPress={row.onPress ?? (() => row.route && router.push(row.route as any))}
            activeOpacity={0.7}
          >
            <Text style={styles.rowIcon}>{row.icon}</Text>
            <View style={styles.rowContent}>
              <Text style={[styles.rowLabel, row.premium && styles.rowLabelPremium]}>{row.label}</Text>
              {row.sublabel && <Text style={styles.rowSublabel}>{row.sublabel}</Text>}
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Lucifer v1.0.0</Text>
          <Text style={styles.footerText}>End-to-end encrypted · Zero knowledge</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background.primary },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xl,
    color: colors.brand.ember,
    letterSpacing: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.default,
    gap: spacing.md,
  },
  rowIcon: { fontSize: 22, width: 32 },
  rowContent: { flex: 1 },
  rowLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.text.primary,
  },
  rowLabelPremium: { color: colors.premium.gold },
  rowSublabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.text.muted,
    marginTop: 2,
  },
  chevron: { fontSize: 22, color: colors.text.muted },
  footer: {
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.xs,
  },
  footerText: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.text.muted,
  },
});
