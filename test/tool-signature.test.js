import test from 'node:test'; import assert from 'node:assert/strict'; import { clean, inkBox } from '../src/tools/signature/clean.js';
const pic = (w, h, paper, ink, at) => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = at(x, y) ? ink : paper + ((x * 7 + y * 3) % 9) - 4; d.set([v, v, v, 255], (y * w + x) * 4); } return d; };
test('paper turns white and ink stays', () => {
  for (const paper of [235, 180, 130]) { const d = clean(pic(100, 60, paper, 30, (x, y) => x > 40 && x < 60 && y > 20 && y < 30)); assert.equal(d[0], 255); assert.ok(d[(25 * 100 + 50) * 4] < 90); const b = inkBox(d, 100, 60); assert.ok(b.x > 30 && b.x <= 41 && b.x + b.w >= 60 && b.x + b.w < 70 && b.y > 12 && b.y <= 21); }
  assert.equal(inkBox(clean(pic(50, 50, 200, 0, () => false)), 50, 50), null); assert.throws(() => clean([1, 2, 3, 4])); assert.throws(() => clean(new Uint8ClampedArray(4), 101));
});
