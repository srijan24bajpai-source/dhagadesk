import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { receipt, MODES } from '../src/tools/payment-receipt/receipt.js';
const b = { no: 'R1', date: '2026-12-09', receiver: 'A Sharma', payer: 'B Verma', amount: '1500', purpose: 'tuition fee for December', mode: 'UPI', ref: 'T123', balance: '' };
test('receipt text and words', () => {
  const r = receipt(b);
  assert.equal(r.date, '09-12-2026'); assert.equal(r.amount, 150000);
  assert.equal(r.words, 'One Thousand Five Hundred Rupees Only');
  assert.match(r.text, /Received ₹1,500 \(One Thousand Five Hundred Rupees Only\) from B Verma towards tuition fee for December\./);
});
test('paise, lakh grouping, balance', () => {
  const r = receipt({ ...b, amount: '1,25,000.50', balance: '₹500' });
  assert.equal(r.amount, 12500050); assert.match(r.words, /^One Lakh Twenty Five Thousand Rupees and Fifty Paise Only$/); assert.equal(r.balance, 50000);
  assert.match(r.text, /₹1,25,000\.50/);
});
test('bad input', () => {
  for (const x of [{ receiver: ' ' }, { payer: '' }, { purpose: '' }, { amount: '' }, { amount: '0' }, { amount: '-5' }, { amount: '1.234' }, { amount: 'abc' }, { date: '' }, { date: '2026-02-30' }, { mode: 'Gold' }, { balance: 'x' }, { no: 'x'.repeat(31) }, { purpose: 'x'.repeat(201) }, { payer: 'x'.repeat(81) }])
    assert.throws(() => receipt({ ...b, ...x }), RangeError);
  assert.ok(MODES.includes('Cash')); assert.doesNotThrow(() => receipt({ ...b, mode: '', ref: '', no: '' }));
});
test('typed text stays text and is trimmed', () => {
  const r = receipt({ ...b, payer: '  <img src=x onerror=1>  ' });
  assert.match(r.text, /from <img src=x onerror=1> towards/);
});
test('every receipt paragraph with typed text wraps long words (no sideways scroll on phones)', () => {
  const s = readFileSync(new URL('../src/tools/payment-receipt/app.js', import.meta.url), 'utf8');
  for (const m of s.matchAll(/el\('p', \{([^}]*)textContent: (?!'Signature)/g)) assert.match(m[1], /className: 'pre'/);
});
test('no network or innerHTML', () => {
  for (const f of ['receipt.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/payment-receipt/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
  const h = readFileSync(new URL('../src/tools/payment-receipt/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(h, /https?:\/\/|<script(?![^>]*src=)/);
});
