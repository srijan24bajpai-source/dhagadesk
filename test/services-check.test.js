import test from 'node:test'; import assert from 'node:assert/strict'; import { parseCsv, check } from '../services/check.js';
const P = { Biodata: 149, Resume: 199, Website: 5500, 'Website with domain': 7500 };
const row = (o) => ({ id: 'pay_1', amount: '149', currency: 'INR', status: 'captured', notes: 'Biodata a@b.in', ...o });
const v = (o) => check([row(o)], P)[0].verdict;
test('payment checks', () => {
  assert.equal(v({}), 'OK');
  assert.equal(v({ amount: '1490' }), 'TOO MUCH'); assert.equal(v({ amount: '14' }), 'TOO LITTLE'); assert.equal(v({ amount: '2000', notes: 'Resume' }), 'TOO MUCH');
  assert.equal(v({ amount: '200', notes: 'Resume' }), 'TOO MUCH'); assert.equal(v({ amount: '199', notes: 'resume me@x.in' }), 'OK');
  assert.equal(v({ status: 'failed' }), 'NOT RECEIVED'); assert.equal(v({ status: 'authorized' }), 'NOT RECEIVED'); assert.equal(v({ amount_refunded: '149' }), 'REFUNDED');
  assert.equal(v({ notes: '' }), 'CHECK NOTE'); assert.equal(v({ notes: '', amount: '333' }), 'UNKNOWN AMOUNT'); assert.equal(v({ currency: 'USD' }), 'WRONG CURRENCY'); assert.equal(v({ amount: 'abc' }), 'UNREADABLE');
  assert.equal(v({ notes: 'Website with domain', amount: '7500' }), 'OK'); assert.equal(v({ notes: 'Website', amount: '7500' }), 'TOO MUCH');
  assert.equal(check([row({ amount: '14900' })], P, { paise: true })[0].verdict, 'OK');
  assert.match(check([row({ amount: '1490' })], P)[0].action, /Refund ₹1341/);
});
test('csv with quotes and odd headers', () => { const r = parseCsv('Payment ID,Amount,Status,Notes\r\npay_9,"5,500",captured,"Website, shop"\n'); assert.deepEqual(r[0], { 'payment id': 'pay_9', amount: '5,500', status: 'captured', notes: 'Website, shop' }); assert.equal(check(r, P)[0].verdict, 'OK'); });
