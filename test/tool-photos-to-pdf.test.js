import test from 'node:test'; import assert from 'node:assert/strict';
import { jpegInfo, buildPdf, fitPdf, checkLimit } from '../src/tools/photos-to-pdf/pdf.js';
// Minimal JPEG header: SOI, SOF0 (h=20, w=30, 3 components), padding, EOI.
const jpg = (w = 30, h = 20, n = 3, m = 0xc0) => new Uint8Array([0xff, 0xd8, 0xff, m, 0, 8 + 3 * n, 8, h >> 8, h & 255, w >> 8, w & 255, n, ...Array(3 * n).fill(1), 1, 2, 3, 0xff, 0xd9]);
const text = (b) => new TextDecoder('latin1').decode(b);
test('jpegInfo reads size and rejects bad files', () => {
  assert.deepEqual(jpegInfo(jpg()), { w: 30, h: 20, n: 3 }); assert.deepEqual(jpegInfo(jpg(300, 5, 1)), { w: 300, h: 5, n: 1 });
  for (const b of [new Uint8Array(0), new Uint8Array([1, 2, 3, 4, 5]), jpg(30, 20, 3, 0xc2), jpg(30, 20, 4), jpg(0, 20), 'x', null, new Uint8Array([0xff, 0xd8, 0xff, 0xd9])]) assert.throws(() => jpegInfo(b), RangeError);
});
test('buildPdf makes a valid structure with correct xref offsets', () => {
  const out = buildPdf([{ jpeg: jpg() }, { jpeg: jpg(10, 40, 1) }]), t = text(out);
  assert.ok(t.startsWith('%PDF-1.4')); assert.ok(t.trimEnd().endsWith('%%EOF')); assert.match(t, /\/Count 2/); assert.match(t, /DeviceGray/); assert.match(t, /DCTDecode/);
  const xr = +/startxref\n(\d+)/.exec(t)[1]; assert.equal(t.slice(xr, xr + 4), 'xref');
  const size = +/\/Size (\d+)/.exec(t)[1]; assert.equal(size, 9);
  const rows = t.slice(xr).split('\n').slice(3, 3 + size - 1);
  rows.forEach((r, i) => { const off = +r.slice(0, 10); assert.equal(t.slice(off, off + `${i + 1} 0 obj`.length), `${i + 1} 0 obj`); });
});
test('page size: A4 or same as picture', () => {
  assert.match(text(buildPdf([{ jpeg: jpg(800, 400) }])), /MediaBox \[0 0 595 842\]/);
  assert.match(text(buildPdf([{ jpeg: jpg(800, 400) }], { a4: false })), /MediaBox \[0 0 600 300\]/);
});
test('bad page lists are refused', () => {
  for (const b of [[], null, 'x', Array(51).fill({ jpeg: jpg() }), [{ jpeg: new Uint8Array(3) }], [{}]]) assert.throws(() => buildPdf(b));
});
test('fitPdf picks the best quality under the limit', async () => {
  const make = async (q) => new Uint8Array(Math.round(q * 100000)); const r = await fitPdf(make, 50000);
  assert.ok(r.bytes.length <= 50000 && r.bytes.length > 49000); assert.equal(await fitPdf(make, 500), null); assert.equal((await fitPdf(make, 1e6)).q, 0.9);
});
test('checkLimit', () => {
  assert.equal(checkLimit(200), 204800); for (const b of [0, 19, NaN, 'a', Infinity, 20001, -5]) assert.throws(() => checkLimit(b), RangeError);
});
