import test from 'node:test'; import assert from 'node:assert/strict';
Object.assign(process.env, { RAZORPAY_KEY_ID: 'rzp_test_x', RAZORPAY_KEY_SECRET: 'sek', LICENSE_SECRET: 'k'.repeat(40) });
const { default: worker } = await import('../worker.js');
let refunded = 0, link;
globalThis.fetch = async (u, o) => { u = String(u);
  if (o.method === 'POST') { const b = JSON.parse(o.body); link = { ...b, id: 'plink_abcdef1', short_url: 'https://rzp.io/i/x', status: 'created', payments: null }; return Response.json(link); }
  if (u.includes('payment_links/?')) return Response.json({ payment_links: [{ id: 'plink_unrelated', order_id: 'order_x', payments: [] }, { id: 'plink_abcdef1', order_id: 'order_1', payments: null }] });
  if (u.includes('/payment_links/')) return Response.json(link);
  return Response.json({ id: 'pay_abcdef1', order_id: 'order_1', amount: 29900, currency: 'INR', status: 'captured', amount_refunded: refunded, email: 'a@b.test', created_at: Math.floor(Date.now() / 1000) }); };
const env = { ASSETS: { fetch: async () => new Response('asset') } };
const call = async (n, b, o = {}) => { const r = await worker.fetch(new Request('https://d.test/api/' + n, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), ...o }), env); return { s: r.status, d: await r.json() }; };
test('buy, return, notice, restore, refund through the worker', async () => {
  const o = (await call('order', {})).d; assert.equal(link.callback_url, 'https://d.test/pricing/'); assert.equal(o.reference.length, 36);
  assert.equal((await call('verify', o)).s, 402); // not paid yet
  link.status = 'paid'; link.payments = [{ payment_id: 'pay_abcdef1', status: 'captured' }];
  assert.equal((await call('verify', { ...o, reference: 'guess' })).s, 402); assert.equal((await call('verify', { linkId: o.linkId })).s, 402);
  const { d } = await call('verify', o); assert.ok(d.license);
  const n = { license: d.license, seller: 'A', client: 'B', invoice: '1', udyam: 'U', accepted: '2026-01-01', agreedDays: '', amount: 1000, asOf: '2026-06-01', bankRate: 5.75 };
  assert.match((await call('notice', n)).d.text, /Total claimed/); assert.equal((await call('notice', { ...n, license: 'x.y' })).s, 402);
  assert.match((await call('statement', n)).d.csv, /Total interest/); assert.equal((await call('statement', { ...n, license: 'x.y' })).s, 402);
  assert.match((await call('pro', { feature: 'duedesk-statement', license: d.license, input: n })).d.csv, /Total due/); assert.equal((await call('pro', { feature: 'constructor', license: d.license })).s, 404); assert.equal((await call('pro', { feature: 'duedesk-statement', license: 'x.y' })).s, 402);
  assert.equal((await call('restore', { paymentId: 'pay_abcdef1', email: 'no@b.test' })).s, 402); assert.equal((await call('restore', { paymentId: 'pay_abcdef1', email: 'A@b.test' })).s, 200);
  assert.equal((await call('order', [])).s, 400);
  refunded = 29900; assert.equal((await call('notice', n)).s, 402); assert.equal((await call('statement', n)).s, 402);
});
test('worker routing', async () => {
  const get = async (p, m = 'GET') => (await worker.fetch(new Request('https://d.test' + p, { method: m }), env)).status;
  assert.equal(await get('/api/config'), 200); assert.equal(await get('/api/order'), 405); assert.equal(await get('/api/constructor'), 404); assert.equal(await get('/'), 200);
});
