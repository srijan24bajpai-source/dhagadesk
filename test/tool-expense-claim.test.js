import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { claim, toPaise, validDate, paiseWords, money, showDate } from '../src/tools/expense-claim/claim.js';
const row = (date, what, amount, kind = 'Travel', receipt = '') => ({ date, what, amount, kind, receipt });
const base = { employee: 'A Kumar', company: 'Shree Traders', rows: [row('2026-12-03', 'Train', '1250.50'), row('2026-12-01', 'Taxi', '300')] };
test('amounts in paise', () => {
  assert.equal(toPaise('₹1,250.5', 'x'), 125050); assert.equal(toPaise('0.05', 'x'), 5);
  for (const b of ['', '0.001', '-5', 'abc', '1e3', '1.234', '1234567890']) assert.throws(() => toPaise(b, 'x'), RangeError);
});
test('dates', () => { assert.ok(validDate('2028-02-29')); assert.ok(!validDate('2026-02-29')); assert.ok(!validDate('2026-13-01')); assert.ok(!validDate('')); assert.equal(showDate('2026-12-03'), '03-12-2026'); });
test('total, sort, by type, net payable', () => {
  const c = claim({ ...base, advance: '500' });
  assert.equal(c.total, 155050); assert.deepEqual(c.rows.map((r) => r.what), ['Taxi', 'Train']);
  assert.equal(c.advance, 50000); assert.equal(c.net, 105050); assert.equal(c.payable, 105050); assert.equal(c.toReturn, 0);
  assert.equal(c.byKind[0].amount, 155050); assert.equal(c.words, 'One Thousand Fifty Rupees and Fifty Paise Only');
  assert.equal(money(155050), '₹1,550.50');
});
test('advance bigger than expenses means employee returns money', () => {
  const c = claim({ ...base, advance: '2000' }); assert.equal(c.toReturn, 44950); assert.equal(c.payable, 0); assert.equal(c.words, paiseWords(44950));
  assert.equal(paiseWords(5), 'Five Paise Only'); assert.equal(paiseWords(0), 'Zero Rupees Only');
});
test('blank rows skipped; claim dates enforced', () => {
  assert.equal(claim({ ...base, rows: [...base.rows, row('', '', '', '', '')] }).rows.length, 2);
  assert.equal(claim({ ...base, rows: [...base.rows, { date: '', kind: 'Travel', what: '', amount: '', receipt: '' }] }).rows.length, 2, 'a new row with only the default type is skipped');
  assert.equal(claim({ ...base, from: '2026-12-01', to: '2026-12-03' }).rows.length, 2);
  assert.throws(() => claim({ ...base, from: '2026-12-02' }), /outside/); assert.throws(() => claim({ ...base, to: '2026-12-02' }), /outside/);
  assert.throws(() => claim({ ...base, from: '2026-12-05', to: '2026-12-01' }), /before/);
});
test('bad input', () => {
  for (const b of [{ employee: ' ' }, { rows: [] }, { rows: [row('2026-12-01', '', '5')] }, { rows: [row('', 'a', '5')] }, { rows: [row('2026-02-30', 'a', '5')] },
    { rows: [row('2026-12-01', 'a', '0')] }, { rows: [row('2026-12-01', 'a', 'x')] }, { rows: [row('2026-12-01', 'x'.repeat(61), '5')] }, { advance: '-1' }, { advance: 'abc' },
    { purpose: 'x'.repeat(201) }, { company: 'x'.repeat(81) }, { rows: Array(61).fill(row('2026-12-01', 'a', '1')) }, { from: '2026-99-01' }])
    assert.throws(() => claim({ ...base, ...b }), RangeError);
});
test('typed text stays text, no network or innerHTML', () => {
  const c = claim({ ...base, employee: '<img src=x onerror=1>', rows: [row('2026-12-01', '<b>x</b>', '5')] }); assert.equal(c.employee, '<img src=x onerror=1>'); assert.equal(c.rows[0].what, '<b>x</b>');
  for (const f of ['claim.js', 'app.js']) assert.doesNotMatch(readFileSync(new URL(`../src/tools/expense-claim/${f}`, import.meta.url), 'utf8'), /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//);
  assert.doesNotMatch(readFileSync(new URL('../src/tools/expense-claim/index.html', import.meta.url), 'utf8'), /https?:\/\/|<script(?![^>]*src=)/);
});
