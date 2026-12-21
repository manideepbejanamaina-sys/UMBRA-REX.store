/**
 * UMBRA REX — Security & Cryptographic Helpers
 * Prevents XSS, order-reference enumeration, and unsafe URLs.
 */

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function sanitizeExternalUrl(url) {
  if (!url) return '';
  try {
    const parsed = new URL(String(url).trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function normalizeOrderRef(ref) {
  return String(ref || '').trim().toUpperCase();
}

export function normalizeContact(contact) {
  const raw = String(contact || '').trim();
  if (!raw) return '';
  if (raw.includes('@')) {
    return raw.toLowerCase();
  }
  const digits = raw.replace(/\D/g, '');
  // Use last 10 digits if international code prefix was added/omitted, else all digits
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits || raw.toLowerCase();
}

export async function sha256Hex(input) {
  const data = new TextEncoder().encode(String(input));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateSecureToken(byteLength = 18) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateOrderRef() {
  const year = new Date().getFullYear();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (let i = 0; i < bytes.length; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `UR-${year}-${suffix}`;
}

export async function buildContactLookupKey(orderRef, contact) {
  const ref = normalizeOrderRef(orderRef);
  const norm = normalizeContact(contact);
  if (!ref || !norm) return '';
  return sha256Hex(`UMBRA_CONTACT:${ref}:${norm}`);
}

export async function buildTokenLookupKey(orderRef, token) {
  const ref = normalizeOrderRef(orderRef);
  const tok = String(token || '').trim();
  if (!ref || !tok) return '';
  return sha256Hex(`UMBRA_TOKEN:${ref}:${tok}`);
}
