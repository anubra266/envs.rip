const PBKDF2_ITERATIONS = 600_000;

const toBase64 = (buf: ArrayBuffer): string =>
  btoa(String.fromCharCode(...new Uint8Array(buf)));

const fromBase64 = (str: string): ArrayBuffer => {
  const bytes = Uint8Array.from(atob(str), (c) => c.charCodeAt(0));
  return bytes.buffer as ArrayBuffer;
};

export async function encrypt(plaintext: string) {
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );
  const exportedKey = await crypto.subtle.exportKey("raw", key);
  return {
    ciphertext: toBase64(ciphertext),
    iv: toBase64(iv.buffer as ArrayBuffer),
    key: toBase64(exportedKey),
  };
}

export async function decrypt(
  ciphertext: string,
  iv: string,
  rawKey: string
) {
  const key = await crypto.subtle.importKey(
    "raw",
    fromBase64(rawKey),
    { name: "AES-GCM" },
    false,
    ["decrypt"]
  );
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64(iv) },
    key,
    fromBase64(ciphertext)
  );
  return new TextDecoder().decode(plaintext);
}

// --- Passphrase protection (PBKDF2 + AES-GCM double-layer) ---

async function deriveKeyFromPassphrase(
  passphrase: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptWithPassphrase(
  plaintext: string,
  passphrase: string
) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passphraseKey = await deriveKeyFromPassphrase(passphrase, salt);

  const innerIv = crypto.getRandomValues(new Uint8Array(12));
  const innerCiphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: innerIv },
    passphraseKey,
    new TextEncoder().encode(plaintext)
  );

  const innerPayload = JSON.stringify({
    c: toBase64(innerCiphertext),
    i: toBase64(innerIv.buffer as ArrayBuffer),
  });

  const { ciphertext, iv, key } = await encrypt(innerPayload);

  return {
    ciphertext,
    iv,
    key,
    salt: toBase64(salt.buffer as ArrayBuffer),
  };
}

export async function decryptInnerLayer(
  innerPayload: string,
  passphrase: string,
  salt: string
): Promise<string> {
  const { c, i } = JSON.parse(innerPayload);
  const saltBytes = new Uint8Array(fromBase64(salt));
  const passphraseKey = await deriveKeyFromPassphrase(passphrase, saltBytes);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64(i) },
    passphraseKey,
    fromBase64(c)
  );
  return new TextDecoder().decode(plaintext);
}
