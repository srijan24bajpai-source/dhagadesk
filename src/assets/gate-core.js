// Freemium rules, shared by the site and tests. No network: unlock links are checked with a public key.
export const FREE_USES = 3, PRICE = 49, GAP = 30 * 60 * 1000;
export const FREE_TOOLS = ['biodata'];
export const PUBLIC_KEY = { kty: 'EC', crv: 'P-256', x: 'OcscZnk-v4km1iHOkIATcYBZ218Ufbbm74Y4cHZw0dU', y: '7tvgKh-rEpzrukFo3hFDp2ISQqdA3DcxUJ9lfpqVDzI' };
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
// A visit within 30 minutes of the last one is the same use.
export function countUse(uses, slug, now) {
  const u = { ...(uses && typeof uses === 'object' ? uses : {}) }, r = u[slug] && Number.isFinite(u[slug].n) ? { ...u[slug] } : { n: 0, last: 0 };
  if (!(now - r.last < GAP && r.last <= now)) r.n += 1;
  r.last = now; u[slug] = r; return { uses: u, n: r.n, blocked: r.n > FREE_USES };
}
// token: "<payload>.<signature>", both base64url. payload: {v:1, e: masked email, x: 'YYYY-MM-DD' last valid day}.
export async function readToken(token, today, subtle = globalThis.crypto?.subtle, key = PUBLIC_KEY) {
  const m = /^([A-Za-z0-9_-]{10,400})\.([A-Za-z0-9_-]{80,90})$/.exec(String(token ?? '').trim()); if (!m || !subtle) return null;
  try {
    const k = await subtle.importKey('jwk', key, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    const ok = await subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, b64(m[2]), new TextEncoder().encode(m[1])); if (!ok) return null;
    const p = JSON.parse(new TextDecoder().decode(b64(m[1])));
    if (p.v !== 1 || !/^\d{4}-\d{2}-\d{2}$/.test(p.x) || p.x < today) return null;
    return { email: String(p.e || '').slice(0, 80), until: p.x };
  } catch { return null; }
}
// Accepts a full unlock link or just the token.
export const tokenFrom = (text) => String(text ?? '').trim().split('#').pop().trim();
