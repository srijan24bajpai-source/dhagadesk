import test from 'node:test'; import assert from 'node:assert/strict';
import { parseLines, slips, inr } from '../src/tools/salary-slip/salary.js';
const base = { company: 'Shree Traders', employee: 'A Kumar', earnings: 'Basic, 20000\nHRA: 8,000.50', deductions: 'Advance, 1000', start: '2026-11', count: 2 };
test('parse lines', () => {
  assert.deepEqual(parseLines('Basic, 20000\n\nHRA: ₹8,000.50', 'E'), [{ name: 'Basic', amount: 20000 }, { name: 'HRA', amount: 8000.5 }]);
  assert.deepEqual(parseLines('', 'E'), []);
  for (const bad of ['Basic', 'Basic, abc', ', 500', 'Basic, -5', 'x'.repeat(41) + ', 5', 'A, 1.234']) assert.throws(() => parseLines(bad, 'E'), RangeError);
  assert.throws(() => parseLines(Array.from({ length: 16 }, (_, i) => `A${i}, 1`).join('\n'), 'E'), RangeError);
});
test('slips total and words', () => {
  const s = slips(base); assert.equal(s.length, 2); assert.equal(s[1].month, 'December 2026');
  assert.equal(s[0].gross, 28000.5); assert.equal(s[0].totalDeductions, 1000); assert.equal(s[0].net, 27000.5);
  assert.equal(s[0].words, 'Twenty Seven Thousand Rupees and 50 Paise Only');
  assert.equal(slips({ ...base, deductions: '', earnings: 'Basic, 15000', count: 1 })[0].words, 'Fifteen Thousand Rupees Only');
  assert.equal(slips({ ...base, earnings: '  basic , 0.10\n x,0.20', deductions: '' })[0].gross, 0.3);
  assert.equal(inr(1234567), '₹12,34,567'); assert.equal(inr(10.5), '₹10.50');
});
test('bad input', () => {
  for (const b of [{ company: '' }, { employee: ' ' }, { earnings: '' }, { earnings: 'Basic, 0' }, { deductions: 'Tax, 99999' }, { start: '' }, { count: 13 }, { days: '40' }, { paidDays: '26.3' }, { days: '26', paidDays: '27' }, { address: 'x'.repeat(201) }, { designation: 'x'.repeat(81) }])
    assert.throws(() => slips({ ...base, ...b }), RangeError);
  assert.equal(slips({ ...base, days: '26', paidDays: '25.5' })[0].paid, '25.5');
});
test('typed html is kept as plain text, never markup', () => {
  const s = slips({ ...base, employee: '<img src=x onerror=1>' })[0]; assert.equal(s.employee, '<img src=x onerror=1>');
});
