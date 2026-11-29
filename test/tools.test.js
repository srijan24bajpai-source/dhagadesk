import test from 'node:test'; import assert from 'node:assert/strict';
import { padTo, setDpi, fit, checkSpec, mmToPx } from '../src/tools/form-photo/jpeg.js'; import { upiLink } from '../src/tools/upi-qr/upi.js'; import { totals, rs } from '../src/tools/quote-maker/totals.js'; import qrcode from '../src/assets/qr.js';
const J = new Uint8Array([255,216,255,224,0,16,74,70,73,70,0,1,1,0,0,1,0,1,0,0,255,217]);
test('jpeg padding stays valid at awkward sizes', () => {
  for (const add of [1, 3, 4, 5, 100, 65536, 65537, 65538, 65540, 65541, 200000]) { const o = padTo(J, J.length + add); assert.ok(o.length >= J.length + add && o.length <= J.length + Math.max(add, 4), String(add));
    let i = 2; while (o[i] === 255 && o[i + 1] === 254) { const n = (o[i + 2] << 8) | o[i + 3]; assert.ok(n >= 2); i += 2 + n; } assert.deepEqual([...o.slice(i)], [...J.slice(2)]); }
  assert.equal(padTo(J, 5), J); const d = setDpi(J, 300); assert.deepEqual([...d.slice(13, 18)], [1, 1, 44, 1, 44]); assert.throws(() => setDpi(new Uint8Array(20), 300)); assert.equal(mmToPx(35, 300), 413);
});
test('fit picks the best quality under the limit', async () => {
  const e = async (q) => new Uint8Array(Math.round(q * 100000)); const r = await fit(e, 50000); assert.ok(r.bytes.length <= 50000 && r.bytes.length > 49000); assert.equal(await fit(e, 500), null); assert.equal((await fit(e, 1e6)).q, 0.98);
  for (const b of [{ w: 0 }, { w: 1.5 }, { max: 0 }, { min: 60 }]) assert.throws(() => checkSpec({ w: 100, h: 100, min: 10, max: 50, ...b }));
});
test('upi link', () => {
  assert.equal(upiLink({ pa: 'shop.1@okbank', pn: 'A & B', am: '99.5', tn: 'INV 1' }), 'upi://pay?pa=shop.1@okbank&pn=A%20%26%20B&am=99.50&cu=INR&tn=INV%201');
  assert.ok(!upiLink({ pa: 'a1@b1'.replace('b1', 'bank'), pn: 'x' }).includes('am='));
  for (const b of [{ pa: 'bad' }, { pa: 'a@b&am=1' }, { pn: '' }, { am: '0' }, { am: '1.234' }, { am: '-4' }]) assert.throws(() => upiLink({ pa: 'ab@bank', pn: 'x', ...b }));
  const q = qrcode(0, 'M'); q.addData('upi://pay?pa=a@b'); q.make(); assert.ok(q.getModuleCount() >= 21);
});
test('quote totals', () => {
  const t = totals([{ name: 'a', qty: 3, rate: '33.33', gst: 18 }, { qty: 1, rate: 100, gst: 5 }], true);
  assert.equal(t.sub, 19999); assert.equal(t.tax, 1800 + 500); assert.equal(t.cgst + t.sgst, t.tax); assert.equal(t.igst, 0); assert.equal(rs(t.total), '₹222.99');
  assert.equal(totals([{ qty: 1, rate: 100, gst: 18 }], false).igst, 1800); for (const b of [{ qty: 0 }, { rate: '' }, { rate: -1 }, { gst: 101 }, { gst: '' }]) assert.throws(() => totals([{ qty: 1, rate: 1, gst: 1, ...b }], true)); assert.throws(() => totals([], true));
});
