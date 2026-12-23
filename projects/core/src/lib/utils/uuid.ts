/**
 * Identifiant UUID v4 fortement typé, aligné sur `Crypto.randomUUID()`.
 */
export type Uuid = `${string}-${string}-${string}-${string}-${string}`;

/**
 * Génère un UUID v4 cryptographiquement sûr (`crypto.randomUUID()` avec repli RFC 4122).
 */
export function generateUuidV4(): Uuid {
  const cryptoApi: Crypto | undefined = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }

  const bytes: Uint8Array<ArrayBuffer> = new Uint8Array(16);
  if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
    cryptoApi.getRandomValues(bytes);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex: string = Array.from(bytes, (byte: number): string =>
    byte.toString(16).padStart(2, '0'),
  ).join('');

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}