import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { declaration, inr, rupees, day, fmt, KINDS, RELATIONS } from '../src/tools/self-declaration/declaration.js';
const b = { lang: 'en', date: '2026-12-08', place: 'Lucknow', name: 'A Kumar', relation: '', parent: '', kind: 'address', to: '', address: '12 Park Road, Lucknow', income: '', altName: '', other: '' };
test('address declaration in English', () => {
  const t = declaration(b).text;
  assert.match(t, /^SELF DECLARATION/); assert.match(t, /I, A Kumar, do hereby declare that:/); assert.match(t, /1\. I reside at 12 Park Road, Lucknow\./);
  assert.match(t, /Place: Lucknow\nDate: 8 December 2026/); assert.match(t, /Signature: A Kumar$/);
});
test('income, name, true, other, relation, Hindi, recipient', () => {
  assert.match(declaration({ ...b, kind: 'income', income: '₹ 1,25,000' }).text, /yearly income is Rs\. 1,25,000\./);
  assert.match(declaration({ ...b, kind: 'name', altName: 'Ajay Kumar' }).text, /"A Kumar" and "Ajay Kumar" are both my name/);
  assert.match(declaration({ ...b, kind: 'true' }).text, /true and correct/);
  assert.match(declaration({ ...b, kind: 'other', other: 'I have no other account.' }).text, /1\. I have no other account\./);
  assert.match(declaration({ ...b, relation: 'S/o', parent: 'R Kumar', to: 'XYZ School' }).text, /I, A Kumar, son of R Kumar, do hereby/);
  assert.match(declaration({ ...b, to: 'XYZ School' }).text, /This declaration is for XYZ School\./);
  const h = declaration({ ...b, lang: 'hi', relation: 'D/o', parent: 'R Kumar', kind: 'income', income: '90000' }).text;
  assert.match(h, /^स्वघोषणा पत्र/); assert.match(h, /पुत्री R Kumar/); assert.match(h, /₹90,000/); assert.match(h, /दिनांक: 8 दिसंबर 2026/);
  for (const [k] of KINDS) assert.doesNotThrow(() => declaration({ ...b, kind: k, lang: 'hi', income: '5', altName: 'x', other: 'x' }));
});
test('rupee helpers', () => {
  assert.equal(inr(999), '999'); assert.equal(inr(1000), '1,000'); assert.equal(inr(1234567), '12,34,567'); assert.equal(rupees(' 1,00,000 '), 100000);
  for (const x of ['', '0', '-5', '12.5', 'abc', '12345678901']) assert.throws(() => rupees(x), RangeError);
});
test('bad input', () => {
  for (const x of [{ name: ' ' }, { place: '' }, { kind: '' }, { kind: 'zz' }, { date: '' }, { date: '2026-02-30' }, { date: '1999-01-01' }, { relation: 'X' }, { relation: 'S/o' },
    { address: ' ' }, { kind: 'income', income: '' }, { kind: 'income', income: '-4' }, { kind: 'name', altName: '' }, { kind: 'other', other: ' ' }])
    assert.throws(() => declaration({ ...b, ...x }), RangeError);
  assert.throws(() => day('', 'x'), RangeError); assert.equal(fmt(day('2026-12-08', 'x'), 1), '8 दिसंबर 2026'); assert.ok(RELATIONS.length === 5);
});
test('typed text stays text and is trimmed', () => {
  const t = declaration({ ...b, name: '  <img src=x onerror=1>  ', address: 'a'.repeat(500) }).text;
  assert.match(t, /I, <img src=x onerror=1>, do hereby/); assert.ok(t.includes('a'.repeat(200)) && !t.includes('a'.repeat(201)));
});
test('no network or innerHTML', () => {
  for (const f of ['declaration.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/self-declaration/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
  const h = readFileSync(new URL('../src/tools/self-declaration/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(h, /https?:\/\/|<script(?![^>]*src=)/);
});
