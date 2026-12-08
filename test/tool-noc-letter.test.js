import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { noc, day, fmt, PURPOSES } from '../src/tools/noc-letter/noc.js';
const b = { lang: 'en', date: '2026-12-08', name: 'A Kumar', desig: 'Analyst', company: 'Shree Traders', place: '', empId: '', dept: '', head: '', purpose: 'study', other: '', to: '', from: '', till: '' };
test('English letter and NOC', () => {
  const r = noc(b);
  assert.match(r.letter, /Date: 8 December 2026/); assert.match(r.letter, /^To,\nThe HR Manager\nShree Traders/m); assert.match(r.letter, /I, A Kumar, work as Analyst at your company\. I need a No Objection Certificate for higher studies\./);
  assert.match(r.certificate, /NO OBJECTION CERTIFICATE/); assert.match(r.certificate, /A Kumar is employed with Shree Traders as Analyst\./); assert.match(r.certificate, /no objection to this employee's application for higher studies\./);
});
test('Hindi, optional details, dates, other purpose', () => {
  const r = noc({ ...b, lang: 'hi', empId: 'E7', dept: 'Sales', head: 'S Rao', place: 'Lucknow', purpose: 'other', other: 'कोर्स', to: 'IIM', from: '2027-01-10', till: '2027-03-01' });
  assert.match(r.letter, /सेवा में,\nS Rao\nShree Traders\nLucknow/); assert.match(r.letter, /कर्मचारी क्रमांक E7, विभाग: Sales/); assert.match(r.letter, /कोर्स \(IIM\), 10 जनवरी 2027 से 1 मार्च 2027 तक के लिए/); assert.match(r.certificate, /अनापत्ति प्रमाण पत्र/);
  const e = noc({ ...b, from: '2027-01-10', till: '2027-03-01', to: 'a university' }); assert.match(e.letter, /for higher studies \(a university\), from 10 January 2027 to 1 March 2027\./);
  for (const [k] of PURPOSES.filter((p) => p[0] !== 'other')) assert.doesNotThrow(() => noc({ ...b, purpose: k, lang: 'hi' }));
});
test('bad input', () => {
  for (const x of [{ name: ' ' }, { desig: '' }, { company: '' }, { purpose: '' }, { purpose: 'nope' }, { purpose: 'other', other: ' ' }, { date: '' }, { date: '2026-02-30' }, { date: '1999-01-01' },
    { from: '2027-01-10' }, { till: '2027-01-10' }, { from: '2027-03-01', till: '2027-01-10' }, { from: '2027-02-30', till: '2027-03-01' }])
    assert.throws(() => noc({ ...b, ...x }), RangeError);
  assert.throws(() => day('', 'x'), RangeError); assert.equal(fmt(day('2026-12-08', 'x'), 1), '8 दिसंबर 2026');
  assert.doesNotThrow(() => noc({ ...b, from: '2027-01-10', till: '2027-01-10' }));
});
test('typed text stays text and is trimmed', () => {
  const r = noc({ ...b, name: '  <img src=x onerror=1>  ', company: 'a'.repeat(500) });
  assert.match(r.letter, /I, <img src=x onerror=1>, work/); assert.ok(r.letter.includes('a'.repeat(120)) && !r.letter.includes('a'.repeat(121)));
});
test('no network or innerHTML', () => {
  for (const f of ['noc.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/noc-letter/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
  const h = readFileSync(new URL('../src/tools/noc-letter/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(h, /https?:\/\/|<script(?![^>]*src=)/);
});
