import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../services/api/auth';
import { usersApi } from '../services/api/users';
import { keysApi } from '../services/api/keys';
import { getOrCreateIdentityKey, generateSignedPrekey, generateOneTimePrekeys } from '../crypto/identityKey';
import { encodeBase64 } from 'tweetnacl-util';

interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  isPremium: boolean;
}

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  error: string | null;
  deviceId: string;
  login: (identifier: string, password: string) => Promise<void>;
  register: (username: string, password: string, displayName: string, email?: string) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  clearError: () => void;
}

function getOrCreateDeviceId(): string {
  return `device_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: false,
  error: null,
  deviceId: getOrCreateDeviceId(),

  clearError: () => set({ error: null }),

  loadUser: async () => {
    try {
      const token = await SecureStore.getItemAsync('lucifer_access_token');
      if (!token) return;
      const user = await usersApi.getMe();
      set({ user });
    } catch {
      set({ user: null });
    }
  },

  login: async (identifier, password) => {
    set({ isLoading: true, error: null });
    try {
      const { deviceId } = get();
      const res = await authApi.login({ identifier, password, deviceId });
      set({ user: res.user, isLoading: false });
    } catch (err: any) {
      set({ error: err?.response?.data?.error ?? 'Login failed', isLoading: false });
    }
  },

  register: async (username, password, displayName, email) => {
    set({ isLoading: true, error: null });
    try {
      const { deviceId } = get();
      const identityKey = await getOrCreateIdentityKey();
      const signedPrekey = await generateSignedPrekey(identityKey.privateKey, 1);
      const oneTimePrekeys = await generateOneTimePrekeys(1, 100);

      const res = await authApi.register({
        username,
        email,
        password,
        displayName,
        deviceId,
        deviceName: 'Mobile',
        platform: 'android',
        keyBundle: {
          identityKeyPub: encodeBase64(identityKey.publicKey),
          signedPrekeyId: signedPrekey.id,
          signedPrekeyPub: encodeBase64(signedPrekey.publicKey),
          signedPrekeySig: encodeBase64(signedPrekey.signature),
          oneTimePrekeys: oneTimePrekeys.map(k => ({
            id: k.id,
            publicKey: encodeBase64(k.publicKey),
          })),
        },
      });

      set({ user: res.user, isLoading: false });
    } catch (err: any) {
      set({ error: err?.response?.data?.error ?? 'Registration failed', isLoading: false });
    }
  },

  logout: async () => {
    const refreshToken = await SecureStore.getItemAsync('lucifer_refresh_token');
    if (refreshToken) {
      await authApi.logout(refreshToken).catch(() => {});
    }
    set({ user: null });
  },
}));
