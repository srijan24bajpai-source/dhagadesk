import test from 'node:test'; import assert from 'node:assert/strict'; import { age, check } from '../src/tools/exam-age/age.js';
const y = (a) => [a.years, a.months, a.days];
test('age in years, months and days', () => {
  assert.deepEqual(y(age('2000-01-15', '2026-08-01')), [26, 6, 17]); assert.deepEqual(y(age('2000-08-01', '2026-08-01')), [26, 0, 0]); assert.deepEqual(y(age('2000-08-02', '2026-08-01')), [25, 11, 30]);
  assert.deepEqual(y(age('2004-02-29', '2025-02-28')), [21, 0, 0]); assert.deepEqual(y(age('2004-01-31', '2004-03-01')), [0, 1, 1]); assert.equal(age('2026-01-01', '2026-01-31').totalDays, 30);
  for (const [a, b] of [['', '2026-01-01'], ['2026-02-30', '2026-03-01'], ['2026-03-01', '2026-01-01'], ['1800-01-01', '2026-01-01']]) assert.throws(() => age(a, b), RangeError);
});
test('limits', () => {
  const c = (dob, o) => check({ dob, on: '2026-08-01', min: '18', max: '32', ...o }).result;
  assert.equal(c('2008-08-01'), 'ok'); assert.equal(c('2008-08-02'), 'under'); assert.equal(c('1994-08-02'), 'ok'); assert.equal(c('1994-08-01'), 'edge'); assert.equal(c('1994-07-31'), 'over');
  assert.equal(c('1992-01-01', { relax: '3' }), 'ok'); assert.equal(c('1992-01-01', { min: '', max: '' }), 'none'); for (const o of [{ min: '40' }, { max: '-1' }, { relax: '1.5' }]) assert.throws(() => c('2000-01-01', o), RangeError);
});
