import { api } from './client';

export const messagesApi = {
  async getMessages(conversationId: string, cursor?: string, limit = 50) {
    const res = await api.get(`/messages/${conversationId}`, { params: { cursor, limit } });
    return res.data;
  },

  async deleteMessage(messageId: string, deleteFor: 'self' | 'everyone' = 'self') {
    await api.delete(`/messages/${messageId}`, { params: { deleteFor } });
  },
};
