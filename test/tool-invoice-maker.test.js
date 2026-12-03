import test from 'node:test'; import assert from 'node:assert/strict';
import { invoice, inWords, gstinShape, parseDate, money } from '../src/tools/invoice-maker/invoice.js';
const base = { kind: 'tax', seller: 'Shree Traders', buyer: 'A Kumar', no: 'INV-1', date: '2026-12-03', dueDays: '15', sameState: true, items: [{ name: 'Chair', hsn: '9401', qty: 2, rate: 1000, gst: 18 }, { name: 'Table', qty: 1, rate: '2500.50', gst: 12 }] };
test('same state splits CGST and SGST, rounds to rupee', () => {
  const r = invoice(base); assert.equal(r.sub, 450050); assert.equal(r.cgst + r.sgst, 36000 + 30006); assert.equal(r.cgst, 33003); assert.equal(r.sgst, 33003);
  assert.equal(r.igst, 0); assert.equal(r.total, 516100); assert.equal(r.roundOff, 516100 - 516056); assert.equal(r.due, '2026-12-18');
  assert.equal(r.words, 'Five Thousand One Hundred Sixty One Rupees Only'); assert.equal(money(r.total), '₹5,161.00');
});
test('other state uses IGST; bill of supply has no GST', () => {
  const r = invoice({ ...base, sameState: false }); assert.equal(r.igst, 66006); assert.equal(r.cgst, 0);
  const s = invoice({ ...base, kind: 'supply', items: [{ name: 'x', qty: 3, rate: 100, gst: 'junk' }] }); assert.equal(s.total, 30000); assert.equal(s.igst + s.cgst + s.sgst, 0);
});
test('words', () => { assert.equal(inWords(100000), 'One Lakh'); assert.equal(inWords(12345678), 'One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight'); assert.throws(() => inWords(0), RangeError); });
test('gstin and dates', () => {
  assert.ok(gstinShape('22AAAAA0000A1Z5')); assert.ok(!gstinShape('22AAAAA0000A1Z')); assert.throws(() => invoice({ ...base, sellerGstin: 'bad' }), RangeError);
  assert.equal(invoice({ ...base, sellerGstin: '22aaaaa0000a1z5' }).sellerGstin, '22AAAAA0000A1Z5');
  assert.throws(() => parseDate('2026-02-30'), RangeError); assert.throws(() => parseDate(''), RangeError);
});
test('bad input', () => {
  for (const b of [{ kind: 'x' }, { seller: ' ' }, { buyer: '' }, { no: '' }, { date: '2026-13-01' }, { dueDays: '-1' }, { dueDays: '1.5' }, { items: [] }, { items: [{ qty: 0, rate: 1, gst: 5 }] }, { items: [{ qty: 1, rate: -1, gst: 5 }] }, { items: [{ qty: 1, rate: 'abc', gst: 5 }] }, { items: [{ qty: 1, rate: 1, gst: 101 }] }, { items: [{ qty: 1, rate: 1, gst: '' }] }, { items: [{ qty: 1, rate: 0, gst: 5 }] }, { seller: 'x'.repeat(121) }])
    assert.throws(() => invoice({ ...base, ...b }), RangeError, JSON.stringify(b));
});
test('typed html stays plain text', () => { const r = invoice({ ...base, buyer: '<img src=x onerror=1>' }); assert.equal(r.buyer, '<img src=x onerror=1>'); });
