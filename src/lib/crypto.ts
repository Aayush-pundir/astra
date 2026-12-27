/** End-to-end encryption for the hosted database. The key never leaves the device, so the server holds only unreadable text. */
export interface Vault { seal(plain: string): Promise<string>; open(sealed: string): Promise<string>; name(id: string): Promise<string> }
const b64 = (b: Uint8Array) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s); }, un = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), text = new TextEncoder();
export async function vault(passphrase: string, account: string, rounds = 600_000): Promise<Vault> {
  if (passphrase.length < 12) throw new Error('Use at least 12 characters.');
  const base = await crypto.subtle.importKey('raw', text.encode(passphrase.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: text.encode(`astra:${account}`), iterations: rounds }, base, 512));
  const aes = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), mac = await crypto.subtle.importKey('raw', bits.slice(32), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return {
    async seal(plain) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, text.encode(plain))), out = new Uint8Array(12 + c.length); out.set(iv); out.set(c, 12); return `v1.${b64(out)}`; },
    async open(sealed) { if (!sealed.startsWith('v1.')) throw new Error('Unknown format.'); const b = un(sealed.slice(3)); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, aes, b.slice(12))); },
    /** Record names can contain dates, so the server sees only a keyed fingerprint of them. */
    async name(id) { return [...new Uint8Array(await crypto.subtle.sign('HMAC', mac, text.encode(id)))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 40); },
  };
}
