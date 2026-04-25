import React from 'react';
import { Tabs, Redirect } from 'expo-router';
import { Text, StyleSheet, View } from 'react-native';
import { useAuthStore } from '../../src/stores/authStore';
import { colors, fonts, fontSize } from '../../src/theme';

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = {
    conversations: '💬',
    discover: '🔍',
    profile: '👤',
    settings: '⚙️',
  };
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.45 }}>{icons[label] ?? '●'}</Text>
      {focused && <View style={styles.activeDot} />}
    </View>
  );
}

export default function AppLayout() {
  const user = useAuthStore(s => s.user);
  if (!user) return <Redirect href="/(auth)/welcome" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.brand.ember,
        tabBarInactiveTintColor: colors.text.muted,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="conversations"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="conversations" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="discover" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="profile" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="settings" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.background.secondary,
    borderTopColor: colors.border.default,
    borderTopWidth: 1,
    height: 64,
    paddingBottom: 8,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.brand.ember,
    marginTop: 3,
  },
});
