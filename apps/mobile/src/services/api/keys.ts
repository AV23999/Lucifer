import { api } from './client';
import type { KeyBundle, KeyBundleUpload } from '@lucifer/shared-types';

export const keysApi = {
  async publishKeys(data: KeyBundleUpload) {
    await api.post('/keys/publish', data);
  },

  async fetchKeyBundle(userId: string): Promise<KeyBundle> {
    const res = await api.get(`/keys/${userId}`);
    return res.data;
  },

  async getOtpkCount(): Promise<number> {
    const res = await api.get('/keys/otpk/count');
    return res.data.remaining;
  },

  async replenishOtpks(oneTimePrekeys: Array<{ id: number; publicKey: string }>) {
    await api.post('/keys/otpk/replenish', { oneTimePrekeys });
  },
};
