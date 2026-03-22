/**
 * End-to-End Encryption utilities using the Web Crypto API.
 *
 * Key exchange: ECDH (P-256)
 * Message encryption: AES-256-GCM
 *
 * Flow:
 *   1. Each user generates an ECDH key pair.
 *   2. Public keys are exchanged (e.g. via the server or QR code).
 *   3. Both parties derive a shared AES key from their private key + the
 *      other's public key.
 *   4. Messages are encrypted/decrypted with AES-GCM using the shared key.
 */

export interface KeyPair {
  publicKey: CryptoKey;
  privateKey: CryptoKey;
}

export interface ExportedKeyPair {
  publicKey: string; // base64-encoded SPKI
  privateKey: string; // base64-encoded PKCS8
}

export interface EncryptedPayload {
  ciphertext: string; // base64
  iv: string; // base64
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function bufferToBase64(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}

function base64ToBuffer(b64: string): ArrayBuffer {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

// ---------------------------------------------------------------------------
// Key Generation
// ---------------------------------------------------------------------------

/**
 * Generate an ECDH key pair for key agreement.
 */
export async function generateKeyPair(): Promise<KeyPair> {
  const keyPair = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey"]
  );
  return {
    publicKey: keyPair.publicKey,
    privateKey: keyPair.privateKey,
  };
}

/**
 * Export a key pair to base64-encoded strings for storage/transmission.
 */
export async function exportKeyPair(keyPair: KeyPair): Promise<ExportedKeyPair> {
  const [pubRaw, privRaw] = await Promise.all([
    crypto.subtle.exportKey("spki", keyPair.publicKey),
    crypto.subtle.exportKey("pkcs8", keyPair.privateKey),
  ]);

  return {
    publicKey: bufferToBase64(pubRaw),
    privateKey: bufferToBase64(privRaw),
  };
}

/**
 * Import a public key from a base64-encoded SPKI string.
 */
export async function importPublicKey(b64: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "spki",
    base64ToBuffer(b64),
    { name: "ECDH", namedCurve: "P-256" },
    true,
    []
  );
}

/**
 * Import a private key from a base64-encoded PKCS8 string.
 */
export async function importPrivateKey(b64: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "pkcs8",
    base64ToBuffer(b64),
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey"]
  );
}

// ---------------------------------------------------------------------------
// Key Derivation
// ---------------------------------------------------------------------------

/**
 * Derive a shared AES-GCM-256 key from your private key and the other
 * party's public key.
 */
export async function deriveSharedKey(
  privateKey: CryptoKey,
  peerPublicKey: CryptoKey
): Promise<CryptoKey> {
  return crypto.subtle.deriveKey(
    { name: "ECDH", public: peerPublicKey },
    privateKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

// ---------------------------------------------------------------------------
// Encryption / Decryption
// ---------------------------------------------------------------------------

/**
 * Encrypt a plaintext string with a shared AES-GCM key.
 * Returns ciphertext and IV, both base64-encoded.
 */
export async function encrypt(
  plaintext: string,
  sharedKey: CryptoKey
): Promise<EncryptedPayload> {
  const encoder = new TextEncoder();
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    sharedKey,
    encoder.encode(plaintext)
  );

  return {
    ciphertext: bufferToBase64(ciphertext),
    iv: bufferToBase64(iv.buffer),
  };
}

/**
 * Decrypt an encrypted payload with a shared AES-GCM key.
 */
export async function decrypt(
  payload: EncryptedPayload,
  sharedKey: CryptoKey
): Promise<string> {
  const decoder = new TextDecoder();

  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64ToBuffer(payload.iv) },
    sharedKey,
    base64ToBuffer(payload.ciphertext)
  );

  return decoder.decode(plaintext);
}

/**
 * Generate a fingerprint (SHA-256 hash) of a public key for verification.
 * Returns a human-readable hex string grouped in pairs.
 */
export async function getKeyFingerprint(publicKey: CryptoKey): Promise<string> {
  const exported = await crypto.subtle.exportKey("spki", publicKey);
  const hash = await crypto.subtle.digest("SHA-256", exported);
  const bytes = new Uint8Array(hash);

  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .match(/.{1,4}/g)!
    .join(" ");
}
