import { createHmac, timingSafeEqual } from 'node:crypto';
const sign = (s, k) => createHmac('sha256', k).update(s).digest('hex');
export function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}
export function issue(payload, secret) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${sign(body, secret)}`;
}
export function read(token, secret, now = Date.now()) {
  const [body, mac, extra] = String(token || '').split('.');
  if (!body || !mac || extra !== undefined || !safeEqual(sign(body, secret), mac)) return null;
  try { const p = JSON.parse(Buffer.from(body, 'base64url')); return p.exp > now ? p : null; } catch { return null; }
}
