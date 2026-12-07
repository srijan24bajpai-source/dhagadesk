import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { bonafide, day, fmt, PURPOSES } from '../src/tools/bonafide/bonafide.js';
const b = { lang: 'en', date: '2026-12-07', name: 'A Kumar', course: 'B.Com 2nd year', school: 'City College', roll: '', father: '', year: '', head: '', place: '', purpose: 'scholarship', other: '' };
test('English letter and certificate', () => {
  const r = bonafide(b);
  assert.match(r.letter, /Date: 7 December 2026/); assert.match(r.letter, /^To,\nThe Principal\nCity College/m); assert.match(r.letter, /I, A Kumar, am a regular student of B\.Com 2nd year at your institution\. I need a bonafide certificate for a scholarship application\./);
  assert.match(r.certificate, /BONAFIDE CERTIFICATE/); assert.match(r.certificate, /A Kumar is a regular student of B\.Com 2nd year at City College\./); assert.match(r.certificate, /issued for a scholarship application/);
});
test('Hindi, optional details, other purpose', () => {
  const r = bonafide({ ...b, lang: 'hi', roll: '42', father: 'R Kumar', year: '2026-27', head: 'Dr S Rao', place: 'Lucknow', purpose: 'other', other: 'वीज़ा आवेदन' });
  assert.match(r.letter, /सेवा में,\nDr S Rao\nCity College\nLucknow/); assert.match(r.letter, /रोल\/नामांकन संख्या 42, पिता\/अभिभावक: R Kumar/); assert.match(r.letter, /सत्र 2026-27/); assert.match(r.letter, /वीज़ा आवेदन के लिए/); assert.match(r.certificate, /बोनाफाइड प्रमाण पत्र/);
  const e = bonafide({ ...b, roll: '42', father: 'R Kumar', year: '2026-27' }); assert.match(e.letter, /\(roll or enrolment no\. 42, son\/daughter of R Kumar\)/); assert.match(e.letter, /session 2026-27/);
  for (const [k] of PURPOSES.filter((p) => p[0] !== 'other')) assert.doesNotThrow(() => bonafide({ ...b, purpose: k, lang: 'hi' }));
});
test('bad input', () => {
  for (const x of [{ name: ' ' }, { course: '' }, { school: '' }, { purpose: '' }, { purpose: 'nope' }, { purpose: 'other', other: ' ' }, { date: '' }, { date: '2026-02-30' }, { date: '1999-01-01' }])
    assert.throws(() => bonafide({ ...b, ...x }), RangeError);
  assert.throws(() => day('', 'x'), RangeError); assert.equal(fmt(day('2026-12-07', 'x'), 1), '7 दिसंबर 2026');
});
test('typed text stays text and is trimmed', () => {
  const r = bonafide({ ...b, name: '  <img src=x onerror=1>  ', school: 'a'.repeat(500) });
  assert.match(r.letter, /I, <img src=x onerror=1>, am/); assert.ok(r.letter.includes('a'.repeat(120)) && !r.letter.includes('a'.repeat(121)));
});
test('no network or innerHTML', () => {
  for (const f of ['bonafide.js', 'app.js']) { const s = readFileSync(new URL(`../src/tools/bonafide/${f}`, import.meta.url), 'utf8'); assert.doesNotMatch(s, /innerHTML|fetch\(|XMLHttpRequest|https?:\/\//); }
  const h = readFileSync(new URL('../src/tools/bonafide/index.html', import.meta.url), 'utf8'); assert.doesNotMatch(h, /https?:\/\/|<script(?![^>]*src=)/);
});
