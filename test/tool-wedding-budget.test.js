import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { weddingBudget, toPaise, money, summary } from '../src/tools/wedding-budget/budget.js';
const it = (name, kind, amount, paid = '') => ({ name, kind, amount, paid });
const base = (items, o = {}) => weddingBudget({ budget: '1000000', guests: '300', items, side: '', ...o });
test('fixed and per guest items', () => {
  const r = base([it('Venue', 'fixed', '200000'), it('Food', 'perhead', '800')]);
  assert.equal(r.cost, (200000 + 800 * 300) * 100); assert.equal(r.rows[1].cost, 24000000); assert.equal(r.left, 100000000 - 44000000); assert.ok(!r.over);
  assert.equal(r.perGuest, Math.round(44000000 / 300)); assert.equal(r.rows[0].percent, 45.5);
});
test('paid, due and over budget', () => {
  const r = base([it('Hall', 'fixed', '700000', '100000.50'), it('Food', 'perhead', '2000', '50000')]);
  assert.equal(r.paid, 15000050); assert.equal(r.due, r.cost - r.paid); assert.ok(r.over); assert.equal(r.left, 100000000 - r.cost);
  assert.match(summary(r), /Over budget by/);
});
test('two family split adds up', () => {
  const r = base([it('A', 'fixed', '1001')], { side: '50' }); assert.equal(r.side.first + r.side.second, r.cost); assert.equal(r.side.first, 50050);
  assert.equal(base([it('A', 'fixed', '10')], { side: '0' }).side.first, 0); assert.equal(base([it('A', 'fixed', '10')], { side: '100' }).side.second, 0); assert.equal(base([it('A', 'fixed', '10')]).side, null);
});
test('money in lakh format', () => { assert.equal(money(12345678), '₹1,23,456.78'); assert.equal(money(-50000), '-₹500'); assert.equal(toPaise('0.5'), 50); });
test('bad input', () => {
  for (const b of ['', '0', '-1', 'abc', '1.234']) assert.throws(() => base([it('A', 'fixed', '1')], { budget: b }), RangeError);
  for (const g of ['-1', '1.5', 'x', '100001']) assert.throws(() => base([it('A', 'fixed', '1')], { guests: g }), RangeError);
  for (const s of ['101', '-5', '2.5', 'x']) assert.throws(() => base([it('A', 'fixed', '1')], { side: s }), RangeError);
  assert.throws(() => base([]), RangeError); assert.throws(() => base([it('', 'fixed', '1')]), /name/); assert.throws(() => base([it('A', 'weekly', '1')]), RangeError);
  assert.throws(() => base([it('A', 'fixed', '-5')]), RangeError); assert.throws(() => base([it('A', 'fixed', '5', 'abc')]), RangeError);
  assert.throws(() => base(Array(101).fill(it('A', 'fixed', '1'))), RangeError); assert.throws(() => base([it('x'.repeat(61), 'fixed', '1')]), RangeError);
});
test('typed text stays text, no network or innerHTML', () => {
  const r = base([it('<img src=x onerror=alert(1)>', 'fixed', '10')]); assert.equal(r.rows[0].name, '<img src=x onerror=alert(1)>');
  for (const f of ['budget.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/wedding-budget/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
});
test('per guest item needs a guest count', () => {
  for (const guests of ['', '0']) assert.throws(() => base([it('Venue', 'fixed', '200000'), it('Food', 'perhead', '800', '50000')], { guests }), /Guests: .*Item 2/);
  assert.equal(base([it('Venue', 'fixed', '200000')], { guests: '' }).cost, 20000000);
});
test('paid cannot be more than the item cost', () => {
  assert.throws(() => base([it('A', 'fixed', '100', '500'), it('B', 'fixed', '1000')]), /Item 1: paid ₹500 is more than its cost ₹100/);
  assert.equal(base([it('A', 'fixed', '100', '100')]).due, 0);
});
test('blank rows are skipped and errors name the row on screen', () => {
  assert.equal(base([it('', 'fixed', ''), it('A', 'fixed', '10')]).rows.length, 1);
  assert.throws(() => base([it('', 'fixed', ''), it('A', 'fixed', 'x')]), /Item 2 amount/);
  assert.throws(() => base([it('A', 'fixed', '10'), it('', 'fixed', '', '5')]), /Item 2: enter a name/);
  assert.throws(() => base([it('', 'fixed', '')]), /at least one item/);
});
