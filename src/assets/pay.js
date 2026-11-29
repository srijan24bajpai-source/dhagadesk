const KEY = 'kk.pass';
export const pass = () => { try { const p = JSON.parse(localStorage.getItem(KEY)); return p && p.expires > Date.now() ? p : null; } catch { return null; } };
const save = (p) => { localStorage.setItem(KEY, JSON.stringify(p)); dispatchEvent(new Event('kk-pass')); };
export async function api(path, body) {
  let r; try { r = await fetch('/api/' + path, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw new Error('No connection. Check your internet and try again.'); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'That did not work. Try again.'); return d;
}
const PENDING = 'kk.pending';
export async function buy() {
  const o = await api('order', {});
  if (!/^https:\/\/([a-z0-9-]+\.)?(rzp\.io|razorpay\.com)\//.test(o.url)) throw new Error('Razorpay did not return a payment page. Try again.');
  localStorage.setItem(PENDING, JSON.stringify({ linkId: o.linkId, reference: o.reference }));
  location.href = o.url;
}
// Runs when Razorpay sends the buyer back, or on a later visit if they closed the tab.
export async function finish() {
  const q = new URLSearchParams(location.search), id = q.get('razorpay_payment_link_id'); let w = null;
  try { w = JSON.parse(localStorage.getItem(PENDING)); } catch {}
  if (id) { if (!w || w.linkId !== id) w = { linkId: id, reference: q.get('razorpay_payment_link_reference_id') || '' }; localStorage.setItem(PENDING, JSON.stringify(w)); history.replaceState(null, '', location.pathname); }
  if (!w) return null;
  const p = await api('verify', w); save(p); localStorage.removeItem(PENDING); return p;
}
export async function restore(paymentId, payer) { const p = await api('restore', { paymentId, payer }); save(p); return p; }
export const refreshConfig = () => api('config').catch(() => ({ enabled: false }));
