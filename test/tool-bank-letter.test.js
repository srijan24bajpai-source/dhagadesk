import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { bank, day, fmt, KINDS } from '../src/tools/bank-letter/bank.js';
const b = { lang: 'en', kind: 'card', date: '2026-12-09', name: 'A Kumar', bank: 'Sample Bank', branch: 'Hazratganj', place: 'Lucknow', acct: '1234 5678', mobile: '+91 98765 43210', card: '', newCard: false, oldAddr: '', newAddr: '', newMobile: '', reason: '', from: '', till: '' };
test('card block English and Hindi', () => {
  const r = bank({ ...b, card: '4321', newCard: true }).letter;
  assert.match(r, /Date: 9 December 2026/); assert.match(r, /The Branch Manager\nSample Bank, Hazratganj\nLucknow/); assert.match(r, /account number 12345678/);
  assert.match(r, /last 4 digits 4321\) is lost or may be misused/); assert.match(r, /replacement card/); assert.match(r, /Contact mobile: 9876543210/);
  const h = bank({ ...b, lang: 'hi' }).letter; assert.match(h, /विषय: डेबिट कार्ड ब्लॉक/); assert.match(h, /9 दिसंबर 2026/);
});
test('address, mobile, close, statement, cheque', () => {
  assert.match(bank({ ...b, kind: 'address', oldAddr: 'old', newAddr: 'new road' }).letter, /from "old" to "new road"/);
  assert.match(bank({ ...b, kind: 'mobile', newMobile: '9123456780' }).letter, /from 9876543210 to 9123456780/);
  assert.match(bank({ ...b, kind: 'close', reason: 'moving' }).letter, /close my account\. Reason: moving/);
  assert.match(bank({ ...b, kind: 'statement', from: '2026-04-01', till: '2026-09-30' }).letter, /from 1 April 2026 to 30 September 2026/);
  assert.match(bank({ ...b, kind: 'cheque' }).letter, /new cheque book/);
  for (const [k] of KINDS) assert.doesNotThrow(() => bank({ ...b, kind: k, lang: 'hi', newAddr: 'x', newMobile: '9123456780', from: '2026-01-01', till: '2026-02-01' }));
});
test('bad input', () => {
  for (const x of [{ name: ' ' }, { bank: '' }, { branch: '' }, { acct: '123' }, { acct: 'abcd1234' }, { acct: '1'.repeat(19) }, { mobile: '12345' }, { mobile: '5876543210' }, { date: '' }, { date: '2026-02-30' }, { kind: 'x' },
    { card: '12345678' }, { card: 'ab12' }, { kind: 'address' }, { kind: 'mobile' }, { kind: 'mobile', newMobile: '9876543210' }, { kind: 'mobile', newMobile: '123' },
    { kind: 'statement' }, { kind: 'statement', from: '2026-05-01', till: '2026-04-01' }, { kind: 'statement', from: '2026-02-30', till: '2026-04-01' }])
    assert.throws(() => bank({ ...b, ...x }), RangeError, JSON.stringify(x));
  assert.throws(() => day('', 'x'), RangeError); assert.equal(fmt(day('2026-12-09', 'x'), 1), '9 दिसंबर 2026');
});
test('typed text stays text and is trimmed', () => {
  const r = bank({ ...b, name: '  <img src=x onerror=1>  ', bank: 'a'.repeat(500) }).letter;
  assert.match(r, /<img src=x onerror=1>/); assert.ok(r.includes('a'.repeat(80)) && !r.includes('a'.repeat(81)));
});
test('no network or innerHTML', () => {
  for (const f of ['bank.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/bank-letter/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
  const h = readFileSync(new URL('../src/tools/bank-letter/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(h, /https?:\/\/|<script(?![^>]*src=)/);
});
