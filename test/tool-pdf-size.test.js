import test from 'node:test'; import assert from 'node:assert/strict'; import { limitBytes, bestQuality, pageScale, safeName } from '../src/tools/pdf-size/plan.js'; import { buildPdf } from '../src/tools/photos-to-pdf/pdf.js';
test('plan', () => {
  assert.equal(limitBytes('200'), 200000); for (const b of [0, 19, 'x', NaN, 99999]) assert.throws(() => limitBytes(b), RangeError);
  assert.equal(bestQuality([100000, 50000, 20000], 1, 60000), 1); assert.equal(bestQuality([100000, 90000], 1, 60000), null); assert.equal(bestQuality([59500], 1, 60000), null);
  assert.equal(pageScale(595, 842, 2), 2); assert.ok(pageScale(5000, 5000, 2) < 1); assert.throws(() => pageScale(0, 5, 1), RangeError);
  assert.equal(safeName('My file.PDF'), 'My file-small.pdf'); assert.equal(safeName('../..'), 'document-small.pdf'); assert.equal(safeName('मेरा.pdf'), 'मेरा-small.pdf');
});
test('page keeps its own size in points', () => { const j = new Uint8Array([255, 216, 255, 192, 0, 17, 8, 0, 20, 0, 30, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 255, 217]); assert.match(new TextDecoder('latin1').decode(buildPdf([{ jpeg: j, pw: 595.28, ph: 841.89 }], { a4: false })), /MediaBox \[0 0 595\.28 841\.89\]/); });
