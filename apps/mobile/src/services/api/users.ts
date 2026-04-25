import { api } from './client';

export const usersApi = {
  async getMe() {
    const res = await api.get('/users/me');
    return res.data;
  },

  async updateMe(data: { displayName?: string; bio?: string; avatarUrl?: string; showLastSeen?: boolean }) {
    const res = await api.patch('/users/me', data);
    return res.data;
  },

  async search(q: string) {
    const res = await api.get('/users/search', { params: { q } });
    return res.data as any[];
  },

  async getProfile(username: string) {
    const res = await api.get(`/users/${username}`);
    return res.data;
  },

  async blockUser(id: string) {
    await api.post(`/users/${id}/block`);
  },

  async unblockUser(id: string) {
    await api.delete(`/users/${id}/block`);
  },

  async getDevices() {
    const res = await api.get('/users/me/devices');
    return res.data;
  },

  async revokeDevice(deviceId: string) {
    await api.delete(`/users/me/devices/${deviceId}`);
  },
};
