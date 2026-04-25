import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { colors, radius, fonts, fontSize } from '../../theme';

interface AvatarProps {
  uri?: string;
  name: string;
  size?: number;
  online?: boolean;
  premium?: boolean;
}

function initials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() ?? '')
    .join('');
}

function nameToColor(name: string): string {
  const palette = ['#8B0000', '#6B0020', '#7B0030', '#5C0040', '#4B0050'];
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) & 0xffffffff;
  return palette[Math.abs(hash) % palette.length];
}

export function Avatar({ uri, name, size = 44, online, premium }: AvatarProps) {
  const bgColor = nameToColor(name);
  return (
    <View style={{ width: size, height: size }}>
      <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: bgColor }]}>
        {uri ? (
          <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} />
        ) : (
          <Text style={[styles.initials, { fontSize: size * 0.35 }]}>{initials(name)}</Text>
        )}
      </View>
      {online !== undefined && (
        <View
          style={[
            styles.onlineIndicator,
            {
              width: size * 0.28,
              height: size * 0.28,
              borderRadius: size * 0.14,
              bottom: 0,
              right: 0,
              backgroundColor: online ? colors.status.online : colors.text.muted,
            },
          ]}
        />
      )}
      {premium && (
        <View style={[styles.premiumBadge, { bottom: 0, left: 0 }]}>
          <Text style={styles.premiumBadgeText}>★</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border.glass,
  },
  initials: {
    fontFamily: fonts.bodySemiBold,
    color: colors.text.primary,
  },
  onlineIndicator: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: colors.background.primary,
  },
  premiumBadge: {
    position: 'absolute',
    backgroundColor: colors.premium.gold,
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  premiumBadgeText: {
    fontSize: 8,
    color: '#000',
  },
});
