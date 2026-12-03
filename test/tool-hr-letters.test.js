import test from 'node:test'; import assert from 'node:assert/strict';
import { letter, inr, KINDS } from '../src/tools/hr-letters/letters.js';
const b = { lang: 'en', kind: 'experience', company: 'Shree Traders', name: 'A Kumar', role: 'Accountant', issue: '2026-12-03', start: '2024-01-15', end: '2026-11-30', signer: 'R Sharma', signRole: 'Director' };
test('experience letter in English and Hindi', () => {
  const t = letter(b); assert.match(t, /EXPERIENCE LETTER/); assert.match(t, /A Kumar worked with Shree Traders as Accountant from 15 January 2024 to 30 November 2026 \(about 2 years 10 months\)/); assert.match(t, /R Sharma, Director/);
  const h = letter({ ...b, lang: 'hi' }); assert.match(h, /अनुभव प्रमाण पत्र/); assert.match(h, /15 जनवरी 2024 से 30 नवंबर 2026/); assert.match(h, /2 वर्ष 10 माह/);
});
test('duration edges', () => {
  assert.match(letter({ ...b, start: '2026-01-01', end: '2026-01-31' }), /\)?\.\n/); assert.ok(!/about/.test(letter({ ...b, start: '2026-01-01', end: '2026-01-20' })));
  assert.match(letter({ ...b, start: '2026-01-01', end: '2026-12-31' }), /about 1 year\)/);
  assert.match(letter({ ...b, start: '2025-01-31', end: '2025-02-27' }), /\.\n/);
});
test('offer letter and pay', () => {
  const o = { ...b, kind: 'offer', start: '2027-01-05', pay: '25,000', place: 'Lucknow' }, t = letter(o);
  assert.match(t, /position of Accountant/); assert.match(t, /Monthly pay: ₹25,000/); assert.match(t, /Place of work: Lucknow/); assert.ok(!letter({ ...o, pay: '' }).includes('Monthly pay'));
  assert.match(letter({ ...o, lang: 'hi' }), /मासिक वेतन: ₹25,000/); assert.equal(inr(1234567), '₹12,34,567');
  for (const pay of ['abc', '-5', '0', '1e9']) assert.throws(() => letter({ ...o, pay }), RangeError);
});
test('relieving letter', () => {
  const t = letter({ ...b, kind: 'relieving', resign: '2026-10-30' }); assert.match(t, /resignation dated 30 October 2026/); assert.match(letter({ ...b, kind: 'relieving' }), /Your resignation has been accepted/);
});
test('bad input', () => {
  for (const x of [{ kind: 'nope' }, { kind: 'constructor' }, { company: ' ' }, { name: '' }, { role: '' }, { issue: '' }, { issue: '2026-02-30' }, { start: '' }, { end: '2023-01-01' }, { end: 'x' }, { kind: 'relieving', resign: '2026-13-01' }])
    assert.throws(() => letter({ ...b, ...x }), RangeError);
  for (const k of Object.keys(KINDS)) assert.ok(letter({ ...b, kind: k, start: '2026-01-01' }));
});
test('typed html stays plain text and long input is cut', () => {
  assert.ok(letter({ ...b, name: '<img src=x onerror=1>' }).includes('<img src=x onerror=1>')); assert.ok(letter({ ...b, company: 'x'.repeat(500) }).length < 1500);
});
