import test from 'node:test'; import assert from 'node:assert/strict';
import { inWords, monthList, receipts } from '../src/tools/rent-receipt/rent.js';
const base = { tenant: 'A Kumar', landlord: 'B Devi', address: '12 MG Road, Pune', amount: '15000', start: '2026-04', count: 12 };
test('amount in words, Indian system', () => {
  assert.equal(inWords(15000), 'Fifteen Thousand'); assert.equal(inWords(100000), 'One Lakh'); assert.equal(inWords(123456), 'One Lakh Twenty Three Thousand Four Hundred Fifty Six');
  assert.equal(inWords(10000000), 'One Crore'); assert.equal(inWords(1), 'One'); assert.equal(inWords(2500), 'Two Thousand Five Hundred'); assert.equal(inWords(100), 'One Hundred');
  for (const b of [0, -5, 1.5, NaN, 1e10]) assert.throws(() => inWords(b));
});
test('months cross the year end', () => {
  const m = monthList('2026-11', 4); assert.deepEqual(m.map((x) => x.label), ['November 2026', 'December 2026', 'January 2027', 'February 2027']);
  for (const [s, c] of [['', 1], ['2026-13', 1], ['2026-04', 0], ['2026-04', 13], ['2026-04', 1.5]]) assert.throws(() => monthList(s, c));
});
test('receipts', () => {
  const r = receipts(base); assert.equal(r.length, 12); assert.equal(r[0].month, 'April 2026'); assert.equal(r[11].month, 'March 2027');
  assert.match(r[0].text, /₹15,000 \(Fifteen Thousand Rupees Only\) from A Kumar/); assert.equal(r[0].paidOn, '');
  assert.equal(receipts({ ...base, day: '5', count: 1, pan: 'abcde1234f' })[0].paidOn, '05 April 2026'); assert.equal(receipts({ ...base, pan: 'abcde1234f', count: 1 })[0].pan, 'ABCDE1234F');
  assert.equal(receipts({ ...base, day: '31', start: '2027-02', count: 1 })[0].paidOn, '28 February 2027'); assert.equal(receipts({ ...base, day: '31', start: '2028-02', count: 1 })[0].paidOn, '29 February 2028'); for (const day of ['45', '0', 'x']) assert.throws(() => receipts({ ...base, day }), RangeError);
  for (const b of [{ tenant: '' }, { landlord: ' ' }, { address: '' }, { amount: '0' }, { amount: '12.5' }, { amount: 'abc' }, { amount: '-3' }, { pan: '12345' }, { tenant: 'x'.repeat(81) }, { start: '' }, { count: 99 }]) assert.throws(() => receipts({ ...base, ...b }), RangeError);
});
