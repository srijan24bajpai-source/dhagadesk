import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { rent, rupees, day, fmt, KINDS, writer } from '../src/tools/rent-letters/rent.js';
const b = { lang: 'en', kind: 'vacate', date: '2026-12-10', name: 'A Kumar', other: 'B Singh', address: '12 Park Road, Lucknow', place: 'Lucknow', vacateOn: '2027-01-31', amount: '', issue: '', oldRent: '', newRent: '', from: '', period: '' };
test('rupees groups the Indian way and refuses bad amounts', () => {
  assert.equal(rupees('25000', 'x'), 'Rs. 25,000'); assert.equal(rupees('₹12,34,567', 'x'), 'Rs. 1,234,567'.replace('1,234,567', '12,34,567')); assert.equal(rupees('500', 'x'), 'Rs. 500');
  for (const x of ['', '0', '-5', '12.5', 'abc', '1'.repeat(10)]) assert.throws(() => rupees(x, 'x'), RangeError, x);
});
test('vacate letter in English and Hindi', () => {
  const r = rent(b).letter; assert.match(r, /Date: 10 December 2026/); assert.match(r, /To,\nB Singh\n\(Landlord\)/); assert.match(r, /vacate the above premises on 31 January 2027/); assert.match(r, /12 Park Road, Lucknow/);
  const h = rent({ ...b, lang: 'hi' }).letter; assert.match(h, /विषय: किराये का परिसर खाली/); assert.match(h, /31 जनवरी 2027/); assert.match(h, /\(मकान मालिक\)/);
});
test('deposit, repair, increase, reminder', () => {
  assert.match(rent({ ...b, kind: 'deposit', amount: '50000', vacateOn: '' }).letter, /deposit of Rs\. 50,000\. Please return/);
  assert.match(rent({ ...b, kind: 'deposit', amount: '50000', vacateOn: '2026-11-30' }).letter, /vacated the premises on 30 November 2026/);
  assert.match(rent({ ...b, kind: 'repair', issue: 'water leak in kitchen' }).letter, /water leak in kitchen/);
  const inc = rent({ ...b, kind: 'increase', oldRent: '10000', newRent: '11000', from: '2027-02-01' }).letter; assert.match(inc, /\(Tenant\)/); assert.match(inc, /Rs\. 10,000.*1 February 2027.*Rs\. 11,000/s);
  assert.match(rent({ ...b, kind: 'reminder', amount: '11000', period: 'December 2026' }).letter, /December 2026, Rs\. 11,000, has not reached me/);
  for (const [k] of KINDS) assert.doesNotThrow(() => rent({ ...b, lang: 'hi', kind: k, ...(k === 'deposit' && { vacateOn: '2026-11-30' }), amount: '100', issue: 'x', oldRent: '1', newRent: '2', from: '2027-01-01', period: 'x' }));
  assert.equal(writer('vacate'), 'tenant'); assert.equal(writer('reminder'), 'landlord');
});
test('bad input', () => {
  const t = (x, k = 'vacate') => assert.throws(() => rent({ ...b, kind: k, amount: '1', issue: 'x', oldRent: '1', newRent: '2', from: '2027-01-01', period: 'x', ...x }), RangeError, JSON.stringify(x));
  for (const x of [{ name: ' ' }, { other: '' }, { address: '' }, { date: '' }, { date: '2026-02-30' }, { kind: 'x' }, { vacateOn: '' }, { vacateOn: '2026-12-01' }, { vacateOn: '2027-02-30' }]) t(x);
  t({ amount: '0' }, 'deposit'); t({ vacateOn: '2027-13-01' }, 'deposit'); t({ issue: ' ' }, 'repair'); t({ oldRent: '' }, 'increase'); t({ newRent: 'abc' }, 'increase'); t({ from: '2026-01-01' }, 'increase'); t({ amount: '' }, 'reminder'); t({ period: '' }, 'reminder');
  assert.throws(() => day('', 'x'), RangeError); assert.equal(fmt(day('2026-12-10', 'x'), 1), '10 दिसंबर 2026');
});
test('typed text stays text and is trimmed', () => {
  const r = rent({ ...b, name: '  <img src=x onerror=1>  ', address: 'a'.repeat(500) }).letter;
  assert.match(r, /<img src=x onerror=1>/); assert.ok(r.includes('a'.repeat(240)) && !r.includes('a'.repeat(241)));
});
test('no network or innerHTML, no outside link, no rule stated', () => {
  for (const f of ['rent.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/rent-letters/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
  const h = readFileSync(new URL('../src/tools/rent-letters/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(h, /https?:\/\/|<script(?![^>]*src=)/);
});

test('deposit letter refuses a vacating date after the letter date', async () => {
  const { rent: r } = await import('../src/tools/rent-letters/rent.js');
  const d = { kind: 'deposit', lang: 'en', name: 'a', other: 'b', address: 'c', amount: '100', date: '2026-12-10' };
  assert.throws(() => r({ ...d, vacateOn: '2026-12-11' }), /after the letter date/);
  assert.match(r({ ...d, vacateOn: '2026-12-10' }).letter, /vacated the premises on 10 December 2026/);
  assert.doesNotMatch(r({ ...d, vacateOn: '' }).letter, /vacated/);
});
