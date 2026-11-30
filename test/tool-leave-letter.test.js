import test from 'node:test'; import assert from 'node:assert/strict'; import { letter, WHY, TO } from '../src/tools/leave-letter/letter.js';
const b = { lang: 'en', to: 'manager', why: 'fever', from: '2026-12-01', till: '2026-12-03', name: 'Asha', today: '2026-11-30' };
test('leave letter', () => {
  assert.match(letter(b), /from 1 December 2026 to 3 December 2026 \(3 days\) because I have a fever/); assert.match(letter({ ...b, till: '' }), /leave on 1 December 2026 because/); assert.match(letter({ ...b, lang: 'hi' }), /1 दिसंबर 2026 से 3 दिसंबर 2026 तक 3 दिन का अवकाश/);
  assert.match(letter({ ...b, other: 'my car broke down.' }), /because my car broke down\. Kindly/); for (const why of Object.keys(WHY)) for (const to of Object.keys(TO)) for (const lang of ['en', 'hi']) assert.ok(letter({ ...b, why, to, lang }));
  for (const x of [{ name: ' ' }, { from: '' }, { from: '2026-02-30' }, { till: '2026-11-01' }, { to: 'constructor' }, { why: 'nope' }]) assert.throws(() => letter({ ...b, ...x }), RangeError);
});
