import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/stores/authStore';
import { Avatar } from '../../src/components/ui/Avatar';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { usersApi } from '../../src/services/api/users';
import { colors, spacing, fonts, fontSize, radius } from '../../src/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');

  const handleSave = async () => {
    await usersApi.updateMe({ displayName });
    setEditing(false);
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/welcome');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.title}>PROFILE</Text>
        </View>

        <View style={styles.avatarSection}>
          <Avatar name={user?.displayName ?? 'U'} uri={user?.avatarUrl} size={96} premium={user?.isPremium} />
          {user?.isPremium && (
            <View style={styles.premiumBadge}>
              <Text style={styles.premiumBadgeText}>★ PREMIUM</Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          {editing ? (
            <>
              <Input
                label="DISPLAY NAME"
                value={displayName}
                onChangeText={setDisplayName}
              />
              <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.md }}>
                <Button title="Save" onPress={handleSave} style={{ flex: 1 }} />
                <Button title="Cancel" variant="ghost" onPress={() => setEditing(false)} style={{ flex: 1 }} />
              </View>
            </>
          ) : (
            <>
              <View style={styles.infoRow}>
                <Text style={styles.label}>DISPLAY NAME</Text>
                <Text style={styles.value}>{user?.displayName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.label}>USERNAME</Text>
                <Text style={styles.value}>@{user?.username}</Text>
              </View>
              <TouchableOpacity onPress={() => setEditing(true)} style={styles.editBtn}>
                <Text style={styles.editBtnText}>Edit Profile</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <View style={styles.actionsSection}>
          {!user?.isPremium && (
            <Button
              title="★ Upgrade to Premium"
              variant="premium"
              onPress={() => router.push('/(app)/settings/premium')}
              style={styles.actionBtn}
            />
          )}
          <Button
            title="Security Settings"
            variant="ghost"
            onPress={() => router.push('/(app)/settings/security')}
            style={styles.actionBtn}
          />
          <Button
            title="Sign Out"
            variant="danger"
            onPress={handleLogout}
            style={styles.actionBtn}
          />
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
  avatarSection: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  premiumBadge: {
    backgroundColor: colors.premium.goldBg,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.premium.gold,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  premiumBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSize.xs,
    color: colors.premium.gold,
    letterSpacing: 2,
  },
  card: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.background.tertiary,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border.glass,
    padding: spacing.xl,
    gap: spacing.md,
  },
  infoRow: { gap: 4 },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.xs,
    color: colors.text.muted,
    letterSpacing: 1,
  },
  value: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.text.primary,
  },
  editBtn: { alignSelf: 'flex-end' },
  editBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.sm,
    color: colors.brand.ember,
  },
  actionsSection: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  actionBtn: { width: '100%' },
});
