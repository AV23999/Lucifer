import { create } from 'zustand';
import { conversationsApi } from '../services/api/conversations';
import { messagesApi } from '../services/api/messages';

interface DecryptedMessage {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  messageType: string;
  createdAt: string;
  expiresAt?: string;
  deliveredAt?: string;
  readAt?: string;
  isDeleted?: boolean;
}

interface Conversation {
  id: string;
  type: 'direct' | 'group';
  name?: string;
  participants: any[];
  lastMessageAt?: string;
}

interface ChatState {
  conversations: Conversation[];
  messages: Record<string, DecryptedMessage[]>;
  isLoadingConversations: boolean;
  isLoadingMessages: Record<string, boolean>;
  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId: string) => Promise<void>;
  addMessage: (msg: DecryptedMessage) => void;
  markDelivered: (conversationId: string, messageId: string) => void;
  markRead: (conversationId: string, messageId: string) => void;
  deleteMessage: (conversationId: string, messageId: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  messages: {},
  isLoadingConversations: false,
  isLoadingMessages: {},

  fetchConversations: async () => {
    set({ isLoadingConversations: true });
    try {
      const conversations = await conversationsApi.list();
      set({ conversations, isLoadingConversations: false });
    } catch {
      set({ isLoadingConversations: false });
    }
  },

  fetchMessages: async (conversationId) => {
    set(s => ({ isLoadingMessages: { ...s.isLoadingMessages, [conversationId]: true } }));
    try {
      const res = await messagesApi.getMessages(conversationId);
      // Messages come back encrypted — decryption happens in the hook
      set(s => ({
        messages: { ...s.messages, [conversationId]: res.data.reverse() },
        isLoadingMessages: { ...s.isLoadingMessages, [conversationId]: false },
      }));
    } catch {
      set(s => ({ isLoadingMessages: { ...s.isLoadingMessages, [conversationId]: false } }));
    }
  },

  addMessage: (msg) => {
    set(s => ({
      messages: {
        ...s.messages,
        [msg.conversationId]: [...(s.messages[msg.conversationId] ?? []), msg],
      },
    }));
  },

  markDelivered: (conversationId, messageId) => {
    set(s => ({
      messages: {
        ...s.messages,
        [conversationId]: (s.messages[conversationId] ?? []).map(m =>
          m.id === messageId ? { ...m, deliveredAt: new Date().toISOString() } : m
        ),
      },
    }));
  },

  markRead: (conversationId, messageId) => {
    set(s => ({
      messages: {
        ...s.messages,
        [conversationId]: (s.messages[conversationId] ?? []).map(m =>
          m.id === messageId ? { ...m, readAt: new Date().toISOString() } : m
        ),
      },
    }));
  },

  deleteMessage: (conversationId, messageId) => {
    set(s => ({
      messages: {
        ...s.messages,
        [conversationId]: (s.messages[conversationId] ?? []).map(m =>
          m.id === messageId ? { ...m, isDeleted: true, text: 'Message deleted' } : m
        ),
      },
    }));
  },
}));
