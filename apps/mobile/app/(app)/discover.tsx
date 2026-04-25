import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '../../src/components/ui/Input';
import { Avatar } from '../../src/components/ui/Avatar';
import { usersApi } from '../../src/services/api/users';
import { conversationsApi } from '../../src/services/api/conversations';
import { useAuthStore } from '../../src/stores/authStore';
import { colors, spacing, fonts, fontSize, radius } from '../../src/theme';

interface SearchUser {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  isPremium: boolean;
}

export default function DiscoverScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const user = useAuthStore(s => s.user);

  const search = useCallback(async (q: string) => {
    if (q.length < 2) { setResults([]); return; }
    setIsSearching(true);
    try {
      const res = await usersApi.search(q);
      setResults(res);
    } catch {}
    setIsSearching(false);
  }, []);

  const handleQueryChange = (t: string) => {
    setQuery(t);
    search(t);
  };

  const startConversation = async (userId: string) => {
    try {
      const conv = await conversationsApi.create({ type: 'direct', participantIds: [userId] });
      router.push(`/(app)/conversations/${conv.id}`);
    } catch {}
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>DISCOVER</Text>
      </View>

      <View style={styles.searchContainer}>
        <Input
          value={query}
          onChangeText={handleQueryChange}
          placeholder="Search by username or name..."
          autoCapitalize="none"
          containerStyle={styles.searchInput}
        />
      </View>

      {isSearching ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.brand.ember} />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={u => u.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.userCard}
              onPress={() => startConversation(item.id)}
              activeOpacity={0.7}
            >
              <Avatar name={item.displayName} uri={item.avatarUrl} size={48} premium={item.isPremium} />
              <View style={styles.userInfo}>
                <Text style={styles.displayName}>{item.displayName}</Text>
                <Text style={styles.username}>@{item.username}</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            query.length > 1 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>No users found for "{query}"</Text>
              </View>
            ) : (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>Search for someone to start a conversation</Text>
              </View>
            )
          }
        />
      )}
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
  searchContainer: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  searchInput: { width: '100%' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.default,
    gap: spacing.md,
  },
  userInfo: { flex: 1 },
  displayName: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.text.primary,
  },
  username: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.text.muted,
  },
  arrow: { fontSize: 18, color: colors.text.muted },
  empty: { flex: 1, alignItems: 'center', paddingTop: spacing.xxxl },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.text.muted,
    textAlign: 'center',
  },
});
