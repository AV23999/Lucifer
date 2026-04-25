export interface IdentityKeyPair {
  publicKey: string;
  privateKey: string;
}

export interface SignedPrekey {
  id: number;
  publicKey: string;
  privateKey: string;
  signature: string;
  createdAt: number;
}

export interface OneTimePrekey {
  id: number;
  publicKey: string;
  privateKey: string;
}

export interface KeyBundleUpload {
  identityKeyPub: string;
  signedPrekeyId: number;
  signedPrekeyPub: string;
  signedPrekeySig: string;
  oneTimePrekeys: Array<{ id: number; publicKey: string }>;
}

export interface EncryptedMessage {
  ciphertext: string;
  messageType: number;
}

export interface SessionState {
  conversationId: string;
  remoteUserId: string;
  sessionData: string;
  updatedAt: number;
}
