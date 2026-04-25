import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useChatStore } from '../../../src/stores/chatStore';
import { useAuthStore } from '../../../src/stores/authStore';
import { MessageBubble } from '../../../src/components/chat/MessageBubble';
import { MessageInput } from '../../../src/components/chat/MessageInput';
import { connectSocket } from '../../../src/services/socket';
import { encryptMessage, decryptMessage } from '../../../src/crypto/messageEncryption';
import { keysApi } from '../../../src/services/api/keys';
import { colors, spacing, fonts, fontSize } from '../../../src/theme';
import { decodeBase64 } from 'tweetnacl-util';

export default function ChatScreen() {
  const { id: conversationId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { messages, fetchMessages, addMessage, isLoadingMessages } = useChatStore();
  const user = useAuthStore(s => s.user);
  const flatListRef = useRef<FlatList>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [conversationName, setConversationName] = useState('');

  const conversationMessages = messages[conversationId] ?? [];
  const isLoading = isLoadingMessages[conversationId];

  useEffect(() => {
    fetchMessages(conversationId);
    setupSocket();
  }, [conversationId]);

  const setupSocket = async () => {
    try {
      const socket = await connectSocket();

      socket.on('message:new', async (payload) => {
        if (payload.conversationId !== conversationId) return;
        if (payload.senderId === user?.id) return;

        try {
          const keyBundle = await keysApi.fetchKeyBundle(payload.senderId);
          const senderPubKey = decodeBase64(keyBundle.identityKeyPub);
          const text = await decryptMessage(conversationId, payload.ciphertext, senderPubKey);
          addMessage({
            id: payload.messageId,
            conversationId,
            senderId: payload.senderId,
            text,
            messageType: payload.messageType,
            createdAt: payload.createdAt,
            expiresAt: payload.expiresAt,
          });
          socket.emit('message:delivered', { messageId: payload.messageId, conversationId });
        } catch {
          addMessage({
            id: payload.messageId,
            conversationId,
            senderId: payload.senderId,
            text: '[Could not decrypt]',
            messageType: payload.messageType,
            createdAt: payload.createdAt,
          });
        }
      });

      socket.on('typing:start', ({ userId }) => {
        if (userId !== user?.id) setIsTyping(true);
      });
      socket.on('typing:stop', ({ userId }) => {
        if (userId !== user?.id) setIsTyping(false);
      });
    } catch {}
  };

  const handleSend = async (text: string) => {
    const socket = await connectSocket().catch(() => null);
    if (!socket) return;

    try {
      // Fetch recipient's public key for encryption
      const conversations = useChatStore.getState().conversations;
      const conv = conversations.find(c => c.id === conversationId);
      const recipient = conv?.participants?.find((p: any) => p.userId !== user?.id);

      let ciphertext: string;
      if (recipient) {
        const keyBundle = await keysApi.fetchKeyBundle(recipient.userId);
        const recipientPubKey = decodeBase64(keyBundle.identityKeyPub);
        ciphertext = await encryptMessage(conversationId, text, recipientPubKey);
      } else {
        // Fallback: can't encrypt without recipient key
        return;
      }

      const tempId = `temp_${Date.now()}`;
      addMessage({
        id: tempId,
        conversationId,
        senderId: user?.id ?? '',
        text,
        messageType: 'text',
        createdAt: new Date().toISOString(),
      });

      socket.emit(
        'message:send',
        { conversationId, ciphertext, messageType: 'text', clientMessageId: tempId },
        (response) => {
          if ('error' in response) {
            // Remove optimistic message on failure
          }
        }
      );
    } catch {}
  };

  const handleTypingStart = async () => {
    const socket = await connectSocket().catch(() => null);
    socket?.emit('typing:start', { conversationId });
  };

  const handleTypingStop = async () => {
    const socket = await connectSocket().catch(() => null);
    socket?.emit('typing:stop', { conversationId });
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerName}>{conversationName || 'Chat'}</Text>
          <Text style={styles.encryptedLabel}>🔒 End-to-end encrypted</Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.brand.ember} />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={conversationMessages}
          keyExtractor={m => m.id}
          renderItem={({ item }) => (
            <MessageBubble
              text={item.text}
              isOwn={item.senderId === user?.id}
              time={item.createdAt}
              isDeleted={item.isDeleted}
              deliveredAt={item.deliveredAt}
              readAt={item.readAt}
              expiresAt={item.expiresAt}
            />
          )}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListFooterComponent={
            isTyping ? (
              <View style={styles.typingIndicator}>
                <Text style={styles.typingText}>typing...</Text>
              </View>
            ) : null
          }
        />
      )}

      <MessageInput
        onSend={handleSend}
        onTypingStart={handleTypingStart}
        onTypingStop={handleTypingStop}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background.primary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
    backgroundColor: colors.background.secondary,
    gap: spacing.md,
  },
  backBtn: { padding: spacing.xs },
  backText: { fontSize: 22, color: colors.brand.ember },
  headerCenter: { flex: 1 },
  headerName: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSize.md,
    color: colors.text.primary,
  },
  encryptedLabel: {
    fontFamily: fonts.body,
    fontSize: fontSize.xs,
    color: colors.text.muted,
  },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  messageList: { paddingVertical: spacing.sm },
  typingIndicator: { paddingHorizontal: spacing.xl, paddingVertical: spacing.xs },
  typingText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.text.muted,
    fontStyle: 'italic',
  },
});
