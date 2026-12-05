import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { parsePeople, splitBills, toPaise, money, summary } from '../src/tools/split-bills/split.js';
const P = ['Asha', 'Ravi', 'Meena'];
const ex = (what, payer, amount, among = null) => ({ what, payer, amount, among });
const run = (expenses, people = P) => splitBills({ people, expenses });
test('parse people', () => {
  assert.deepEqual(parsePeople(' Asha \nRavi,  Meena  Rao\n\n'), ['Asha', 'Ravi', 'Meena Rao']);
  assert.throws(() => parsePeople('Asha'), /at least 2/); assert.throws(() => parsePeople('Asha\nasha'), /twice/);
  assert.throws(() => parsePeople('A\nB\nx'.padEnd(5) + 'y'.repeat(31)), /too long/);
  assert.throws(() => parsePeople(Array.from({ length: 21 }, (_, i) => 'P' + i).join('\n')), /20/);
});
test('equal split and one payment', () => {
  const r = run([ex('Hotel', 'Asha', '3000')], ['Asha', 'Ravi']);
  assert.equal(r.total, 300000); assert.deepEqual(r.transfers, [{ from: 'Ravi', to: 'Asha', amount: 150000 }]);
  assert.equal(r.balances[0].net, 150000); assert.match(summary(r), /Ravi pays Asha ₹1,500/);
});
test('paisa left over is never lost', () => {
  const r = run([ex('A', 'Asha', '100'), ex('B', 'Ravi', '100.01'), ex('C', 'Meena', '0.05')]);
  assert.equal(r.balances.reduce((s, b) => s + b.share, 0), r.total); assert.equal(r.balances.reduce((s, b) => s + b.net, 0), 0);
  const t = run([ex('A', 'Asha', '100')]); assert.deepEqual(t.balances.map((b) => b.share).sort(), [3333, 3333, 3334]);
});
test('only some people share an expense', () => {
  const r = run([ex('Room', 'Asha', '1000', ['Asha', 'Ravi']), ex('Taxi', 'Meena', '300')]);
  assert.equal(r.balances.find((b) => b.name === 'Meena').share, 10000); assert.equal(r.balances.find((b) => b.name === 'Asha').share, 60000);
  const sum = r.transfers.reduce((s, t) => s + t.amount, 0), owed = r.balances.filter((b) => b.net > 0).reduce((s, b) => s + b.net, 0); assert.equal(sum, owed);
});
test('few payments settle everyone and nobody is both payer and receiver', () => {
  const people = ['A', 'B', 'C', 'D', 'E'];
  const r = run([ex('x', 'A', '500'), ex('y', 'B', '70'), ex('z', 'C', '1000.50'), ex('w', 'A', '33.33', ['A', 'D', 'E'])], people);
  assert.ok(r.transfers.length <= people.length - 1);
  const net = new Map(r.balances.map((b) => [b.name, b.net]));
  for (const t of r.transfers) { assert.ok(t.amount > 0); net.set(t.from, net.get(t.from) + t.amount); net.set(t.to, net.get(t.to) - t.amount); }
  for (const v of net.values()) assert.equal(v, 0);
  const from = new Set(r.transfers.map((t) => t.from)); assert.ok(r.transfers.every((t) => !from.has(t.to)));
});
test('already even means settled; blank rows skipped', () => {
  const r = run([ex('', '', ''), ex('A', 'Asha', '30', ['Asha']), ex('B', 'Ravi', '30', ['Ravi'])]);
  assert.deepEqual(r.transfers, []); assert.equal(r.rows.length, 2); assert.match(summary(r), /Everyone is settled/);
});
test('money and paise', () => { assert.equal(money(12345678), '₹1,23,456.78'); assert.equal(toPaise('0.5'), 50); });
test('bad input', () => {
  assert.throws(() => run([]), /at least one/); assert.throws(() => run([ex('', '', '')]), /at least one/);
  for (const a of ['', '0', '-5', 'abc', '1.234', '1e3']) assert.throws(() => run([ex('A', 'Asha', a)]), RangeError);
  assert.throws(() => run([ex('', 'Asha', '5')]), /what it was for/); assert.throws(() => run([ex('A', 'Zed', '5')]), /who paid/);
  assert.throws(() => run([ex('A', 'Asha', '5', [])]), /who shares/); assert.throws(() => run([ex('A', 'Asha', '5', ['Zed'])]), /who shares/);
  assert.throws(() => run([ex('x'.repeat(61), 'Asha', '5')]), /too long/); assert.throws(() => splitBills({ people: ['A'], expenses: [] }), /2 people/);
  assert.throws(() => run(Array(201).fill(ex('A', 'Asha', '1'))), /200/);
});
test('typed text stays text, no network or innerHTML', () => {
  const r = run([ex('<img src=x onerror=alert(1)>', 'Asha', '10')]); assert.equal(r.rows[0].what, '<img src=x onerror=alert(1)>');
  assert.deepEqual(parsePeople('<b>x</b>\ny'), ['<b>x</b>', 'y']);
  for (const f of ['split.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/split-bills/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
  const h = readFileSync(new URL('../src/tools/split-bills/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(h, /https?:\/\/|<script(?![^>]*src=)/);
});
