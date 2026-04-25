import React, { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, SafeAreaView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useChatStore } from '../../../src/stores/chatStore';
import { useAuthStore } from '../../../src/stores/authStore';
import { ConversationListItem } from '../../../src/components/chat/ConversationListItem';
import { colors, spacing, fonts, fontSize } from '../../../src/theme';

export default function ConversationsScreen() {
  const router = useRouter();
  const { conversations, fetchConversations, isLoadingConversations } = useChatStore();
  const user = useAuthStore(s => s.user);

  useEffect(() => {
    fetchConversations();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>LUCIFER</Text>
        <TouchableOpacity onPress={() => router.push('/(app)/discover')} style={styles.composeBtn}>
          <Text style={styles.composeIcon}>✏️</Text>
        </TouchableOpacity>
      </View>

      {isLoadingConversations ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.brand.ember} size="large" />
        </View>
      ) : conversations.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>𖤐</Text>
          <Text style={styles.emptyTitle}>THE VOID IS SILENT</Text>
          <Text style={styles.emptyText}>Start a conversation by searching for a user</Text>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={c => c.id}
          renderItem={({ item }) => {
            const otherParticipant = item.participants?.find((p: any) => p.userId !== user?.id);
            const name = item.type === 'group' ? (item.name ?? 'Group') : (otherParticipant?.user?.displayName ?? 'Unknown');
            return (
              <ConversationListItem
                id={item.id}
                name={name}
                lastMessageAt={item.lastMessageAt}
                onPress={() => router.push(`/(app)/conversations/${item.id}`)}
              />
            );
          }}
          onRefresh={fetchConversations}
          refreshing={isLoadingConversations}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background.primary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  composeBtn: { padding: spacing.xs },
  composeIcon: { fontSize: 22 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  emptyIcon: { fontSize: 64, color: colors.brand.ash },
  emptyTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.lg,
    color: colors.text.muted,
    letterSpacing: 2,
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.text.muted,
    textAlign: 'center',
    paddingHorizontal: spacing.xxl,
  },
});
