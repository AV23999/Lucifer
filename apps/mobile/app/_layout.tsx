import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '../src/stores/authStore';
import { useBiometrics } from '../src/hooks/useBiometrics';
import { colors } from '../src/theme';
import { Button } from '../src/components/ui/Button';
import { Text } from 'react-native';
import { fonts, fontSize } from '../src/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [appReady, setAppReady] = useState(false);
  const loadUser = useAuthStore(s => s.loadUser);
  const { isLocked, unlock } = useBiometrics();

  useEffect(() => {
    loadUser().finally(() => {
      setAppReady(true);
      SplashScreen.hideAsync();
    });
  }, []);

  if (!appReady) return null;

  if (isLocked) {
    return (
      <View style={styles.lockScreen}>
        <StatusBar style="light" />
        <Text style={styles.lockIcon}>🔒</Text>
        <Text style={styles.lockTitle}>LUCIFER</Text>
        <Text style={styles.lockSub}>Locked</Text>
        <Button title="Unlock" onPress={unlock} style={styles.unlockBtn} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background.primary } }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(app)" />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  lockScreen: {
    flex: 1,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  lockIcon: { fontSize: 64 },
  lockTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.xxxl,
    color: colors.brand.ember,
    letterSpacing: 8,
  },
  lockSub: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.text.secondary,
  },
  unlockBtn: { marginTop: 16, width: 200 },
});
