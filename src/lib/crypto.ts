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
