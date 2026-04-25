import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { usersApi } from '../../../src/services/api/users';
import { colors, spacing, fonts, fontSize } from '../../../src/theme';

export default function SecurityScreen() {
  const router = useRouter();
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);
  const [devices, setDevices] = useState<any[]>([]);

  useEffect(() => {
    LocalAuthentication.hasHardwareAsync().then(has => {
      LocalAuthentication.isEnrolledAsync().then(enrolled => {
        setBiometricsAvailable(has && enrolled);
      });
    });
    loadDevices();
  }, []);

  const loadDevices = async () => {
    try {
      const d = await usersApi.getDevices();
      setDevices(d);
    } catch {}
  };

  const revokeDevice = (deviceId: string) => {
    Alert.alert('Revoke Device', 'Remove this device from your account?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Revoke',
        style: 'destructive',
        onPress: async () => {
          await usersApi.revokeDevice(deviceId);
          loadDevices();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>SECURITY</Text>
      </View>

      <ScrollView>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ENCRYPTION</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoIcon}>🔐</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>End-to-End Encrypted</Text>
              <Text style={styles.infoDesc}>Your messages are encrypted on your device. Even Lucifer servers cannot read them.</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>BIOMETRIC LOCK</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Auto-lock after 30s</Text>
            <Switch
              value={biometricsAvailable}
              disabled={!biometricsAvailable}
              trackColor={{ true: colors.brand.ember, false: colors.border.default }}
              thumbColor={colors.text.primary}
            />
          </View>
          {!biometricsAvailable && (
            <Text style={styles.warning}>No biometrics enrolled on this device. Set up Face ID or fingerprint in your device settings.</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>LINKED DEVICES</Text>
          {devices.map(d => (
            <View key={d.id} style={styles.deviceRow}>
              <View>
                <Text style={styles.deviceName}>{d.deviceName ?? d.platform}</Text>
                <Text style={styles.deviceMeta}>{new Date(d.lastActiveAt).toLocaleDateString()}</Text>
              </View>
              <TouchableOpacity onPress={() => revokeDevice(d.id)}>
                <Text style={styles.revokeText}>Revoke</Text>
              </TouchableOpacity>
            </View>
          ))}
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
    color: colors.brand.ember,
    letterSpacing: 4,
  },
  section: { padding: spacing.lg, gap: spacing.md },
  sectionTitle: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.xs,
    color: colors.text.muted,
    letterSpacing: 2,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.tertiary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.glass,
    padding: spacing.md,
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  infoIcon: { fontSize: 24 },
  infoTitle: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text.primary, marginBottom: 4 },
  infoDesc: { fontFamily: fonts.body, fontSize: 13, color: colors.text.secondary, lineHeight: 18 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.default,
  },
  rowLabel: { fontFamily: fonts.body, fontSize: 15, color: colors.text.primary },
  warning: { fontFamily: fonts.body, fontSize: 12, color: colors.status.warning, marginTop: spacing.xs },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.default,
  },
  deviceName: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text.primary },
  deviceMeta: { fontFamily: fonts.body, fontSize: 12, color: colors.text.muted },
  revokeText: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.status.error },
});
