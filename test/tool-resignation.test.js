import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { resignation, lastDay, day, iso, fmt, weekday } from '../src/tools/resignation/resign.js';
const b = { lang: 'en', submit: '2026-12-07', name: 'A Kumar', role: 'Accountant', company: 'Shree Traders', notice: '30', last: '', boss: '', bossRole: '', reason: '', handover: true };
test('last working day adds calendar days', () => {
  assert.equal(iso(lastDay('2026-12-07', 30)), '2027-01-06'); assert.equal(iso(lastDay('2027-01-31', '30')), '2027-03-02');
  assert.equal(iso(lastDay('2027-12-31', 0)), '2027-12-31'); assert.equal(iso(lastDay('2028-02-28', 1)), '2028-02-29');
  assert.equal(weekday(lastDay('2026-12-07', 30)), 'Wednesday');
});
test('letter in English and Hindi', () => {
  const r = resignation(b); assert.equal(r.days, 30); assert.equal(iso(r.last), '2027-01-06');
  assert.match(r.text, /Date: 7 December 2026/); assert.match(r.text, /resign from my position as Accountant at Shree Traders/); assert.match(r.text, /notice period of 30 days, my last working day will be 6 January 2027 \(Wednesday\)/);
  assert.match(r.text, /hand over my work/); assert.match(r.text, /The Manager \/ Human Resources/);
  const h = resignation({ ...b, lang: 'hi' }); assert.match(h.text, /त्यागपत्र/); assert.match(h.text, /6 जनवरी 2027 \(बुधवार\)/);
});
test('own last day, boss, reason, no handover, one day', () => {
  const r = resignation({ ...b, last: '2027-01-15', boss: 'R Sharma', bossRole: 'Director', reason: 'to take up a new role', handover: false });
  assert.equal(r.days, 39); assert.match(r.text, /R Sharma\nDirector/); assert.match(r.text, /Dear R Sharma,/); assert.match(r.text, /Reason: to take up a new role\./); assert.ok(!/hand over/.test(r.text));
  assert.match(resignation({ ...b, notice: '1' }).text, /notice period of 1 day,/); assert.match(resignation({ ...b, notice: '0' }).text, /My last working day will be 7 December 2026/);
});
test('bad input', () => {
  for (const x of [{ name: ' ' }, { role: '' }, { company: '' }, { submit: '' }, { submit: '2026-02-30' }, { submit: '1999-01-01' }, { notice: '' }, { notice: '-1' }, { notice: '366' }, { notice: '2.5' }, { notice: 'abc' }, { last: 'x' }, { last: '2026-12-01' }, { last: '2026-13-01' }])
    assert.throws(() => resignation({ ...b, ...x }), RangeError);
  assert.throws(() => lastDay('2026-12-07', 1e9), RangeError); assert.throws(() => day('', 'x'), RangeError); assert.equal(fmt(day('2026-12-07', 'x')), '7 December 2026');
});
test('typed text stays text and is trimmed', () => {
  const r = resignation({ ...b, name: '  <img src=x onerror=1>  ', reason: 'a'.repeat(500) }); assert.match(r.text, /I, <img src=x onerror=1>, am/); assert.ok(r.text.includes('a'.repeat(200)) && !r.text.includes('a'.repeat(201)));
});
test('no network or innerHTML', () => {
  for (const f of ['resign.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/resignation/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
  const h = readFileSync(new URL('../src/tools/resignation/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(h, /https?:\/\/|<script(?![^>]*src=)/);
});
