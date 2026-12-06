import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { cgpa, toPercent, needed, scaleOf } from '../src/tools/cgpa-calc/cgpa.js';
const w = [{ sgpa: '8.2', credits: '20' }, { sgpa: '7.6', credits: '22' }];
test('credit weighted CGPA', () => {
  assert.equal(cgpa(w).cgpa, '7.89'); assert.equal(cgpa(w).credits, 42); assert.equal(cgpa(w).semesters, 2);
  assert.equal(cgpa([{ sgpa: '9', credits: '' }, { sgpa: '8', credits: '' }]).cgpa, '8.50'); assert.equal(cgpa([{ sgpa: '9', credits: '' }]).credits, null);
  assert.equal(cgpa([{ sgpa: '3.5', credits: '' }], '4').cgpa, '3.50'); assert.equal(cgpa([{ sgpa: '', credits: '' }, ...w]).semesters, 2);
});
test('percentage uses the typed multiplier only', () => {
  assert.equal(toPercent(cgpa(w).cgpa, '9.5'), '74.96'); assert.equal(toPercent(8, '10'), '80.00');
  for (const m of ['', '0', '-1', 'abc', '101']) assert.throws(() => toPercent(8, m), RangeError);
  assert.throws(() => toPercent(9.9, '10.5'), /more than 100/);
});
test('SGPA needed next semester', () => {
  assert.equal(needed(w, '10', '24', '8').need, '8.20'); assert.equal(needed(w, '10', '24', '8').possible, true);
  assert.equal(needed(w, '10', '10', '5').need, '0.00'); const n = needed(w, '10', '2', '10'); assert.equal(n.possible, false);
  // reaching the stated SGPA gives at least the target
  const x = Number(needed(w, '10', '24', '8').need); assert.ok((8.2 * 20 + 7.6 * 22 + x * 24) / 66 >= 8 - 1e-9);
  assert.throws(() => needed([{ sgpa: '8', credits: '' }], '10', '20', '8'), /credits/); assert.throws(() => needed(w, '10', '0', '8'), RangeError); assert.throws(() => needed(w, '10', '20', '11'), RangeError);
});
test('bad input', () => {
  for (const r of [[], [{ sgpa: '', credits: '' }], [{ sgpa: 'x', credits: '' }], [{ sgpa: '-1', credits: '' }], [{ sgpa: '10.5', credits: '' }], [{ sgpa: '8', credits: '0' }], [{ sgpa: '8', credits: '20' }, { sgpa: '7', credits: '' }], [{ sgpa: '', credits: '20' }], [{ sgpa: '8', credits: '999' }], Array(21).fill({ sgpa: '8', credits: '' })])
    assert.throws(() => cgpa(r), RangeError);
  for (const s of ['0', '101', 'a', '-5']) assert.throws(() => scaleOf(s), RangeError); assert.equal(scaleOf(''), 10);
  assert.throws(() => cgpa(null), RangeError);
});
test('typed text stays text; no network or innerHTML', () => {
  assert.throws(() => cgpa([{ sgpa: '<img src=x onerror=1>', credits: '' }]), (e) => e instanceof RangeError && !/<img/.test(e.message));
  for (const f of ['cgpa.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/cgpa-calc/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
  const h = readFileSync(new URL('../src/tools/cgpa-calc/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(h, /https?:\/\/|<script(?![^>]*src=)/);
});
