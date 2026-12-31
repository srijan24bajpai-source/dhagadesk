const KEY = 'kk.pass';
const UNLOCK_KEY = 'sh.unlock.pass';
const SERVICE_KEY = 'kk.service';
const readStore = (k) => { try { const p = JSON.parse(localStorage.getItem(k)); return p && p.expires > Date.now() ? p : null; } catch { return null; } };
export const pass = () => readStore(KEY);
export const unlockPass = () => readStore(UNLOCK_KEY);
export const serviceReceipt = () => readStore(SERVICE_KEY);
const save = (p) => {
  const k = p.kind === 'unlock' ? UNLOCK_KEY : p.kind === 'service' ? SERVICE_KEY : KEY;
  localStorage.setItem(k, JSON.stringify(p));
  dispatchEvent(new Event('kk-pass'));
};
export async function api(path, body) {
  let r; try { r = await fetch('/api/' + path, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw new Error('No connection. Check your internet and try again.'); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'That did not work. Try again.'); return d;
}
const PENDING = 'kk.pending';
export async function createOrder(product = 'srijanhub-pro-1y', opts = {}) {
  const payload = { product };
  if (opts.shop) payload.shop = opts.shop;
  if (opts.returnTo) payload.returnTo = opts.returnTo;
  const o = await api('order', payload);
  if (!/^https:\/\/([a-z0-9-]+\.)?(rzp\.io|razorpay\.com)\//.test(o.url)) throw new Error('Razorpay did not return a payment page. Try again.');
  const w = { linkId: o.linkId, reference: o.reference, product: o.product || product };
  localStorage.setItem(PENDING, JSON.stringify(w));
  return { ...w, url: o.url };
}
export async function buy(product = 'srijanhub-pro-1y', opts = {}) {
  const o = await createOrder(product, opts);
  location.href = o.url;
}
export async function verifyOrder(w) {
  const p = await api('verify', w);
  save(p);
  localStorage.removeItem(PENDING);
  return p;
}
// Runs when Razorpay sends the buyer back, or on a later visit if they closed the tab.
export async function finish() {
  const q = new URLSearchParams(location.search), id = q.get('razorpay_payment_link_id'); let w = null;
  try { w = JSON.parse(localStorage.getItem(PENDING)); } catch {}
  if (id) { if (!w || w.linkId !== id) w = { linkId: id, reference: q.get('razorpay_payment_link_reference_id') || '' }; localStorage.setItem(PENDING, JSON.stringify(w)); history.replaceState(null, '', location.pathname); }
  if (!w) return null;
  return verifyOrder(w);
}
export async function restore(paymentId, payer) { const p = await api('restore', { paymentId, payer }); save(p); return p; }
export const refreshConfig = () => api('config').catch(() => ({ enabled: false }));
