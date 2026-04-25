import nacl from 'tweetnacl';
import { encodeBase64, decodeBase64 } from 'tweetnacl-util';

export function encryptFile(fileBytes: Uint8Array): { encrypted: Uint8Array; key: string; nonce: string } {
  const key = nacl.randomBytes(nacl.secretbox.keyLength);
  const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
  const encrypted = nacl.secretbox(fileBytes, nonce, key);
  return {
    encrypted,
    key: encodeBase64(key),
    nonce: encodeBase64(nonce),
  };
}

export function decryptFile(encrypted: Uint8Array, keyB64: string, nonceB64: string): Uint8Array {
  const key = decodeBase64(keyB64);
  const nonce = decodeBase64(nonceB64);
  const decrypted = nacl.secretbox.open(encrypted, nonce, key);
  if (!decrypted) throw new Error('File decryption failed');
  key.fill(0);
  return decrypted;
}
