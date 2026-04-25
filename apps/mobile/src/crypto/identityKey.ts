import nacl from 'tweetnacl';
import { keyStore } from './keyStore';

export interface IdentityKeyPair {
  publicKey: Uint8Array;
  privateKey: Uint8Array;
}

export async function generateAndStoreIdentityKey(): Promise<IdentityKeyPair> {
  const keyPair = nacl.box.keyPair();
  await keyStore.storeIdentityKey(keyPair.publicKey, keyPair.secretKey);
  return { publicKey: keyPair.publicKey, privateKey: keyPair.secretKey };
}

export async function getOrCreateIdentityKey(): Promise<IdentityKeyPair> {
  const existing = await keyStore.getIdentityKeyPair();
  if (existing) return existing;
  return generateAndStoreIdentityKey();
}

export async function generateSignedPrekey(identityPrivateKey: Uint8Array, id: number) {
  const keyPair = nacl.box.keyPair();
  const signature = nacl.sign.detached(keyPair.publicKey, identityPrivateKey.slice(0, 32));
  await keyStore.storeSignedPrekey(id, keyPair.publicKey, keyPair.secretKey, signature);
  return { id, publicKey: keyPair.publicKey, privateKey: keyPair.secretKey, signature };
}

export async function generateOneTimePrekeys(startId: number, count = 100) {
  const prekeys = [];
  for (let i = 0; i < count; i++) {
    const keyPair = nacl.box.keyPair();
    const id = startId + i;
    await keyStore.storeOneTimePrekey(id, keyPair.publicKey, keyPair.secretKey);
    prekeys.push({ id, publicKey: keyPair.publicKey });
  }
  return prekeys;
}
