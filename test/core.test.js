import test from 'node:test'; import assert from 'node:assert/strict';
import { dueDate, interest, reminder, inr } from '../src/tools/duedesk/calc.js';
import { issue, read } from '../lib/license.js';
import { config, paidPass, licenseFor, samePayer, PRODUCT } from '../lib/server.js';
import { notice } from '../lib/notice.js';
test('due date: 15 without terms, agreed, capped at 45', () => {
  assert.equal(dueDate('2026-12-01', ''), '2026-12-16'); assert.equal(dueDate('2026-12-01', 30), '2026-12-31');
  assert.equal(dueDate('2026-12-01', 90), '2027-01-15'); assert.equal(dueDate('2026-12-01', 0), '2026-12-01');
  assert.throws(() => dueDate('2026-02-30', 5)); assert.throws(() => dueDate('2026-02-01', -1));
});
test('interest', () => {
  const y = interest({ amount: 100000, due: '2025-01-01', asOf: '2026-01-01', bankRate: 5.75 });
  assert.equal(y.months, 12); assert.equal(y.annualRate, 17.25);
  assert.equal(y.interest, Math.round((100000 * 1.014375 ** 12 - 100000) * 100) / 100);
  const ten = interest({ amount: 100000, due: '2026-01-01', asOf: '2026-01-11', bankRate: 5.75 });
  assert.equal(ten.interest, 472.6);
  assert.equal(interest({ amount: 5, due: '2026-02-01', asOf: '2026-01-01' }).interest, 0);
  assert.equal(interest({ amount: 5, due: '2026-01-31', asOf: '2026-02-28' }).months, 1);
  assert.throws(() => interest({ amount: 0, due: '2026-01-01', asOf: '2026-01-02' }));
  assert.throws(() => reminder('x', {}));
});
const S = 'k'.repeat(40);
test('licence rejects tampering and expiry', () => {
  const t = issue({ exp: 100 }, S); assert.ok(read(t, S, 50)); assert.equal(read(t, S, 101), null);
  assert.equal(read(t + 'a', S, 50), null); assert.equal(read(t, 'other', 50), null); assert.equal(read('', S), null);
});
test('live keys stay off without opt in', () => {
  const e = { RAZORPAY_KEY_ID: 'rzp_live_x', RAZORPAY_KEY_SECRET: 's', LICENSE_SECRET: S };
  assert.equal(config(e).enabled, false); assert.equal(config({ ...e, ALLOW_LIVE_PAYMENTS: 'yes' }).enabled, true);
  assert.equal(config({ ...e, RAZORPAY_KEY_ID: 'rzp_test_x' }).enabled, true); assert.equal(config({}).enabled, false);
});
const fake = (p, l) => async (u) => { u = String(u);
  if (u.includes('payment_links/?')) return Response.json({ payment_links: [{ id: 'plink_unrelated', order_id: 'order_x', payments: [] }, { id: 'plink_abcdef1', order_id: 'order_1', payments: null }] });
  if (u.includes('/payment_links/')) return Response.json({ id: 'plink_abcdef1', amount: 29900, currency: 'INR', status: 'paid', reference_id: 'ref', notes: { product: PRODUCT.id }, payments: [{ payment_id: 'pay_abcdef1', status: 'captured' }], ...l });
  return Response.json({ id: 'pay_abcdef1', order_id: 'order_1', amount: 29900, currency: 'INR', status: 'captured', amount_refunded: 0, created_at: Math.floor(Date.now() / 1000), ...p }); };
test('only a complete payment for this product counts', async () => {
  const c = { keyId: 'rzp_test_x', secret: 's', license: S, live: false }, L = { linkId: 'plink_abcdef1' };
  const p = await paidPass(c, { ...L, reference: 'ref' }, fake({})); assert.ok(read(licenseFor(c, p).license, S));
  assert.equal((await paidPass(c, { paymentId: 'pay_abcdef1' }, fake({}))).id, 'pay_abcdef1');
  for (const bad of [{ amount: 100 }, { status: 'failed' }, { amount_refunded: 1 }, { currency: 'USD' }]) await assert.rejects(paidPass(c, L, fake(bad)));
  for (const bad of [{ notes: null }, { status: 'created' }, { payments: [] }, { payments: null }, { amount: 100 }, { currency: 'USD' }]) await assert.rejects(paidPass(c, L, fake({}, bad)));
  for (const bad of [{ linkId: '../x' }, {}, { ...L, reference: '' }, { ...L, reference: 'no' }, { paymentId: 'pay_other99' }, { paymentId: '' }]) await assert.rejects(paidPass(c, bad, fake({})));
  assert.equal((await paidPass(c, { paymentId: 'pay_abcdef1' }, fake({ order_id: null, description: '#abcdef1' }))).id, 'pay_abcdef1');
  await assert.rejects(paidPass(c, { paymentId: 'pay_abcdef1' }, fake({ order_id: 'order_zzz' })), /not for Srijan Hub/);
  assert.throws(() => licenseFor(c, { id: 'p', created_at: 1 }));
});
test('notice', () => {
  const d = { seller: 'A', client: 'B', invoice: '1', udyam: 'U', accepted: '2026-01-01', agreedDays: 45, amount: 100000, asOf: '2026-06-01', bankRate: 5.75 };
  assert.match(notice(d), /due by 2026-02-15/); assert.throws(() => notice({ ...d, udyam: '' })); assert.throws(() => notice({ ...d, asOf: '2026-01-02' }));
});
test('restore matches the payer by email or phone', () => {
  const p = { email: 'A@b.test', contact: '+919876543210' };
  for (const g of ['a@b.test', '9876543210', '+91 98765 43210', '09876543210']) assert.ok(samePayer(p, g), g);
  for (const g of ['', null, undefined, '3210', 'x@b.test', '9876543211', '11119999999876543210']) assert.ok(!samePayer(p, g), String(g));
  assert.ok(!samePayer({ email: 'void@razorpay.com' }, 'void@razorpay.com')); assert.ok(!samePayer({}, ''));
});
test('money shows two decimals', () => { assert.equal(inr(3638.1), '₹3,638.10'); assert.equal(inr(50000), '₹50,000'); });
test('statement adds up to the same interest', async () => {
  const { statement } = await import('../lib/statement.js');
  for (const asOf of ['2026-06-01', '2026-02-20', '2027-03-31']) {
    const d = { accepted: '2026-01-01', agreedDays: 45, amount: 100000, asOf, bankRate: 5.75, invoice: '=1+1', client: 'A "B"' };
    const csv = statement(d), r = interest({ amount: 100000, due: '2026-02-15', asOf, bankRate: 5.75 });
    const rows = csv.split('\r\n').filter((l) => /^"\d{4}-/.test(l)).map((l) => l.replace(/"/g, '').split(','));
    assert.ok(Math.abs(rows.reduce((s, x) => s + +x[3], 0) - r.interest) < 0.011);
    assert.equal(+rows.at(-1)[4], r.total); assert.equal(rows.at(-1)[1], asOf);
    assert.ok(csv.includes("'=1+1") && csv.includes('"A ""B"""'));
  }
  assert.throws(() => statement({ accepted: '2026-01-01', agreedDays: 45, amount: 1, asOf: '2026-01-02', bankRate: 5 }));
});
