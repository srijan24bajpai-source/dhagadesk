import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { complaint, day, fmt, KINDS } from '../src/tools/consumer-complaint/complaint.js';
const b = { lang: 'en', kind: 'refund', date: '2026-12-10', name: 'A Kumar', mobile: '+91 98765 43210', place: 'Lucknow', addr: '', firm: 'Sample Store', item: 'Blue kettle', ref: 'OD123', orderDate: '2026-11-20', amount: '1499', details: '', earlier: '' };
test('refund letter English and Hindi', () => {
  const r = complaint(b).letter;
  assert.match(r, /Date: 10 December 2026/); assert.match(r, /Subject: Complaint: Refund not received \(OD123\)/); assert.match(r, /"Blue kettle" from you on 20 November 2026 \(order or reference number OD123\)\. I paid Rs 1,499\./);
  assert.match(r, /refund the full amount \(Rs 1,499\)/); assert.match(r, /Contact mobile: 9876543210/); assert.doesNotMatch(r, /\n\n\n/);
  const h = complaint({ ...b, lang: 'hi' }).letter; assert.match(h, /20 नवंबर 2026/); assert.match(h, /₹1,499/); assert.match(h, /रिफंड नहीं मिला/);
});
test('every kind works, amount and earlier complaint optional', () => {
  for (const [k] of KINDS) for (const lang of ['en', 'hi']) assert.ok(complaint({ ...b, kind: k, lang, amount: '', ref: '', earlier: '2026-12-01', details: 'Box was open' }).letter.length > 100);
  assert.match(complaint({ ...b, earlier: '2026-12-01' }).letter, /complained about this on 1 December 2026/);
  assert.match(complaint({ ...b, amount: 'Rs. 12,50,000.5' }).letter, /Rs 12,50,000\.50/);
  assert.doesNotMatch(complaint({ ...b, amount: '' }).letter, /Rs /);
});
test('bad input', () => {
  for (const x of [{ name: ' ' }, { firm: '' }, { item: '' }, { mobile: '12345' }, { mobile: '5876543210' }, { date: '' }, { orderDate: '' }, { orderDate: '2026-02-30' }, { orderDate: '2026-12-11' },
    { kind: 'x' }, { amount: 'abc' }, { amount: '-5' }, { amount: '0' }, { amount: '1.234' }, { earlier: '2026-13-01' }, { earlier: '2026-11-01' }, { earlier: '2026-12-11' }])
    assert.throws(() => complaint({ ...b, ...x }), RangeError, JSON.stringify(x));
  assert.throws(() => day('', 'x'), RangeError); assert.equal(fmt(day('2026-12-09', 'x'), 1), '9 दिसंबर 2026');
});
test('typed text stays text and is trimmed', () => {
  const r = complaint({ ...b, name: '  <img src=x onerror=1>  ', firm: 'a'.repeat(500) }).letter;
  assert.match(r, /<img src=x onerror=1>/); assert.ok(r.includes('a'.repeat(100)) && !r.includes('a'.repeat(101)));
});
test('no network or innerHTML', () => {
  for (const f of ['complaint.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/consumer-complaint/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
  const h = readFileSync(new URL('../src/tools/consumer-complaint/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(h, /https?:\/\/|<script(?![^>]*src=)/);
});
