import * as SecureStore from 'expo-secure-store';
import { encodeBase64, decodeBase64 } from 'tweetnacl-util';

const KEYS = {
  identityPublic: 'lucifer_identity_public_key',
  identityPrivate: 'lucifer_identity_private_key',
  signedPrekeyPrefix: 'lucifer_spk_',
  otpkPrefix: 'lucifer_otpk_',
  sessionPrefix: 'lucifer_session_',
} as const;

export const keyStore = {
  async storeIdentityKey(publicKey: Uint8Array, privateKey: Uint8Array) {
    await SecureStore.setItemAsync(KEYS.identityPublic, encodeBase64(publicKey));
    await SecureStore.setItemAsync(KEYS.identityPrivate, encodeBase64(privateKey));
  },

  async getIdentityKeyPair(): Promise<{ publicKey: Uint8Array; privateKey: Uint8Array } | null> {
    const pub = await SecureStore.getItemAsync(KEYS.identityPublic);
    const priv = await SecureStore.getItemAsync(KEYS.identityPrivate);
    if (!pub || !priv) return null;
    return { publicKey: decodeBase64(pub), privateKey: decodeBase64(priv) };
  },

  async storeSignedPrekey(id: number, publicKey: Uint8Array, privateKey: Uint8Array, signature: Uint8Array) {
    const data = JSON.stringify({
      pub: encodeBase64(publicKey),
      priv: encodeBase64(privateKey),
      sig: encodeBase64(signature),
      createdAt: Date.now(),
    });
    await SecureStore.setItemAsync(`${KEYS.signedPrekeyPrefix}${id}`, data);
  },

  async getSignedPrekey(id: number): Promise<{ publicKey: Uint8Array; privateKey: Uint8Array; signature: Uint8Array } | null> {
    const raw = await SecureStore.getItemAsync(`${KEYS.signedPrekeyPrefix}${id}`);
    if (!raw) return null;
    const d = JSON.parse(raw);
    return {
      publicKey: decodeBase64(d.pub),
      privateKey: decodeBase64(d.priv),
      signature: decodeBase64(d.sig),
    };
  },

  async storeOneTimePrekey(id: number, publicKey: Uint8Array, privateKey: Uint8Array) {
    const data = JSON.stringify({ pub: encodeBase64(publicKey), priv: encodeBase64(privateKey) });
    await SecureStore.setItemAsync(`${KEYS.otpkPrefix}${id}`, data);
  },

  async getAndDeleteOneTimePrekey(id: number): Promise<{ publicKey: Uint8Array; privateKey: Uint8Array } | null> {
    const raw = await SecureStore.getItemAsync(`${KEYS.otpkPrefix}${id}`);
    if (!raw) return null;
    await SecureStore.deleteItemAsync(`${KEYS.otpkPrefix}${id}`);
    const d = JSON.parse(raw);
    return { publicKey: decodeBase64(d.pub), privateKey: decodeBase64(d.priv) };
  },

  async storeSession(conversationId: string, sessionData: string) {
    await SecureStore.setItemAsync(`${KEYS.sessionPrefix}${conversationId}`, sessionData);
  },

  async getSession(conversationId: string): Promise<string | null> {
    return SecureStore.getItemAsync(`${KEYS.sessionPrefix}${conversationId}`);
  },

  async deleteSession(conversationId: string) {
    await SecureStore.deleteItemAsync(`${KEYS.sessionPrefix}${conversationId}`);
  },
};
