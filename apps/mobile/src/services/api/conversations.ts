import { api } from './client';

export const conversationsApi = {
  async list() {
    const res = await api.get('/conversations');
    return res.data;
  },

  async create(data: { type: 'direct' | 'group'; participantIds: string[]; name?: string }) {
    const res = await api.post('/conversations', data);
    return res.data;
  },

  async setDisappearingTimer(conversationId: string, timerSecs: number | null) {
    await api.patch(`/conversations/${conversationId}/timer`, { timerSecs });
  },
};
