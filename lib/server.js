import { createHmac } from 'node:crypto';
import { issue, safeEqual } from './license.js';
export const PRODUCTS = {
  'srijanhub-pro-1y': { id: 'srijanhub-pro-1y', name: 'Srijan Hub Pro, 1 year', amount: 29900, currency: 'INR', days: 365, kind: 'pro' },
  'srijanhub-unlock-1y': { id: 'srijanhub-unlock-1y', name: 'Srijan Hub Tools Unlock, 1 year', amount: 4900, currency: 'INR', days: 365, kind: 'unlock' },
  'shop-monthly': { id: 'shop-monthly', name: 'Shop Online Monthly (Website + Posters + Videos)', amount: 99900, currency: 'INR', days: 30, kind: 'service' },
  'website-care': { id: 'website-care', name: 'Website Care Monthly', amount: 49900, currency: 'INR', days: 30, kind: 'service' },
  'website-one': { id: 'website-one', name: 'Shop Website, One-Time Setup', amount: 550000, currency: 'INR', days: 0, kind: 'service' },
  'website-domain': { id: 'website-domain', name: 'Shop Website with Domain Setup', amount: 750000, currency: 'INR', days: 0, kind: 'service' },
};
export const PRODUCT = PRODUCTS['srijanhub-pro-1y'];
export class Problem extends Error { constructor(status, msg) { super(msg); this.status = status; } }

export function config(env = process.env) {
  const keyId = env.RAZORPAY_KEY_ID || '', secret = env.RAZORPAY_KEY_SECRET || '', license = env.LICENSE_SECRET || '';
  const webhookSecret = env.RAZORPAY_WEBHOOK_SECRET || '';
  const upiId = /^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9.]{1,63}$/.test(env.MERCHANT_UPI_ID || '') ? env.MERCHANT_UPI_ID : '';
  const live = keyId.startsWith('rzp_live_');
  // Live keys stay off until someone deliberately opts in; see docs/GO-LIVE.md.
  const enabled = Boolean(keyId && secret && license.length >= 32 && (!live || env.ALLOW_LIVE_PAYMENTS === 'yes'));
  return { keyId, secret, license, webhookSecret, upiId, live, enabled };
}

export function verifyWebhookSignature(rawBody, signature, webhookSecret) {
  if (!webhookSecret || !signature) return false;
  const expected = createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
  return safeEqual(expected, String(signature).trim());
}

export async function rzp(cfg, path, body, fetcher = fetch) {
  const r = await fetcher(`https://api.razorpay.com/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: 'Basic ' + Buffer.from(`${cfg.keyId}:${cfg.secret}`).toString('base64'), 'content-type': 'application/json' },
    body: body && JSON.stringify(body), signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) throw new Problem(r.status === 400 || r.status === 404 ? 400 : 502, 'Razorpay could not find or complete that payment.');
  return r.json();
}

// Trusts only Razorpay's own record: our product, right amount, captured, not refunded.
export async function paidPass(cfg, { linkId, reference, paymentId, expectedProductId }, fetcher = fetch) {
  if (paymentId !== undefined) {
    if (!/^pay_[A-Za-z0-9]{6,40}$/.test(paymentId)) throw new Problem(400, 'That payment ID does not look right. It starts with pay_.');
    // Razorpay's payment_id filter can return unrelated links, so match the order ourselves.
    const paid = await rzp(cfg, `/payments/${paymentId}`, null, fetcher);
    const hint = /^#([A-Za-z0-9]{6,40})$/.exec(paid.description || '');
    const found = await rzp(cfg, `/payment_links/?payment_id=${paymentId}`, null, fetcher);
    const mine = (found.payment_links || []).find((l) => (paid.order_id && l.order_id === paid.order_id) || (l.payments || []).some((x) => x.payment_id === paymentId));
    linkId = mine?.id || (hint && `plink_${hint[1]}`);
    if (!linkId) throw new Problem(402, 'That payment is not for Srijan Hub.');
  }
  if (!/^plink_[A-Za-z0-9]{6,40}$/.test(linkId || '')) throw new Problem(400, 'That payment link does not look right.');
  const link = await rzp(cfg, `/payment_links/${linkId}`, null, fetcher);
  const prod = PRODUCTS[link.notes?.product];
  if (!prod || (expectedProductId && prod.id !== expectedProductId) || link.amount !== prod.amount || link.currency !== prod.currency) {
    throw new Problem(402, expectedProductId === PRODUCT.id ? 'That payment is not for Srijan Hub Pro.' : 'That payment is not for a Srijan Hub plan.');
  }
  // The reference is random and known only to the buyer's browser and Razorpay.
  if (reference !== undefined && !safeEqual(reference, link.reference_id)) throw new Problem(402, 'That payment could not be verified.');
  const done = (link.payments || []).find((x) => x.status === 'captured' && (paymentId === undefined || x.payment_id === paymentId));
  if (link.status !== 'paid' || !done) throw new Problem(402, 'That payment is not complete yet. Wait a minute, then reload this page.');
  const p = await rzp(cfg, `/payments/${done.payment_id}`, null, fetcher);
  if (p.status !== 'captured' || p.amount !== prod.amount || p.currency !== prod.currency || p.amount_refunded > 0) throw new Problem(402, 'That payment is not complete, or it was refunded.');
  return { ...p, linkId, product: prod };
}
// Razorpay may collect only a phone number, and then fills a shared placeholder email.
export function samePayer(p, given) {
  const g = String(given ?? '').trim().toLowerCase();
  if (g.includes('@')) return Boolean(p.email) && !p.email.toLowerCase().endsWith('@razorpay.com') && g === p.email.toLowerCase();
  const d = (v) => String(v ?? '').replace(/\D/g, ''); const a = d(g), c = d(p.contact);
  return a.length >= 10 && c.length >= 10 && a.slice(-10) === c.slice(-10) && a.length <= 13;
}
export function licenseFor(cfg, p, now = Date.now()) {
  const prod = p.product || PRODUCT;
  const days = prod.days > 0 ? prod.days : 365;
  const exp = p.created_at * 1000 + days * 86400000;
  if (exp <= now) throw new Problem(402, 'That pass has expired. Buy a new one to continue.');
  return {
    kind: prod.kind || 'pro',
    product: prod.id,
    productName: prod.name,
    license: issue({ product: prod.id, pay: p.id, link: p.linkId, exp, test: !cfg.live }, cfg.license),
    expires: exp,
    test: !cfg.live,
  };
}

const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
export const post = (fn) => async (request) => {
  try {
    if (!(request.headers.get('content-type') || '').startsWith('application/json')) throw new Problem(415, 'Send JSON.');
    const raw = await request.text();
    if (raw.length > 20000) throw new Problem(413, 'That request is too large.');
    let body; try { body = JSON.parse(raw || '{}'); } catch { throw new Problem(400, 'Send valid JSON.'); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Problem(400, 'Send a JSON object.');
    const cfg = config();
    if (!cfg.enabled) throw new Problem(503, 'Payments are not open yet.');
    return json(await fn(body, cfg, request));
  } catch (e) {
    if (e instanceof Problem) return json({ error: e.message }, e.status);
    if (e instanceof RangeError) return json({ error: e.message }, 400);
    console.error(e.name, e.message);
    return json({ error: 'Something failed on our side. Try again in a minute.' }, 500);
  }
};
export { json };
