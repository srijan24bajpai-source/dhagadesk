import test from 'node:test'; import assert from 'node:assert/strict'; import { attendance } from '../src/tools/attendance/attendance.js';
const a = (attended, held, required, left) => attendance({ attended, held, required, left });
test('meeting the limit', () => {
  assert.equal(a(42, 50, 75).canMiss, 6); assert.equal(a(42, 50, 75).percent, 84); assert.equal(a(75, 100, 75).canMiss, 0); assert.ok(a(75, 100, 75).meets); assert.equal(a(100, 100, 75).canMiss, 33);
  assert.equal(a(30, 30, 100).canMiss, 0); assert.ok(a(30, 30, 100).meets);
});
test('below the limit', () => {
  const r = a(30, 50, 75); assert.ok(!r.meets); assert.equal(r.mustAttend, 30); assert.ok((30 + 30) / (50 + 30) >= 0.75 && (30 + 29) / (50 + 29) < 0.75);
  assert.equal(a(29, 30, 100).mustAttend, null); assert.equal(a(0, 10, 75).mustAttend, 30); assert.equal(a(2, 3, 67).percent, 66.6); assert.ok(!a(2, 3, 67).meets);
});
test('plan for the rest of the term', () => {
  assert.deepEqual(a(60, 80, 75, 40).plan, { possible: true, left: 40, mustAttend: 30, canMiss: 10 }); assert.equal(a(90, 100, 75, 0).plan.mustAttend, 0);
  assert.equal(a(10, 50, 75, 5).plan.possible, false); assert.equal(a(10, 50, 75, '').plan, undefined);
});
test('bad input', () => {
  for (const [x, y, z, l] of [['', 10, 75], [5, '', 75], [5, 10, ''], [5, 0, 75], [11, 10, 75], [-1, 10, 75], [5, 10, 0], [5, 10, 101], [5.5, 10, 75], [5, 10, 75, -2], [5, 10, 75, 1.5], ['abc', 10, 75], [5, 10, 75, 'x']]) assert.throws(() => a(x, y, z, l), RangeError);
});
