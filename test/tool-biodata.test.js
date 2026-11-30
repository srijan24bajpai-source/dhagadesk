import test from 'node:test'; import assert from 'node:assert/strict'; import { startRows, relabel, sheet, DEFAULTS } from '../src/tools/biodata/biodata.js';
test('biodata', () => {
  const r = startRows('en'); assert.throws(() => sheet(r, 'en'), RangeError); r[0].value = ' Asha '; r.push({ section: 'family', label: 'Gotra', value: 'X' }, { section: 'family', label: '', value: 'lost' });
  const s = sheet(r, 'hi'); assert.equal(s.title, 'बायोडाटा'); assert.deepEqual(s.sections[0].rows, [['Name', 'Asha']]); assert.deepEqual(s.sections[1].rows, [['Gotra', 'X']]);
  const h = relabel(r, 'hi'); assert.equal(h[0].label, 'नाम'); assert.equal(h.find((x) => x.value === 'X').label, 'Gotra'); assert.deepEqual(relabel(h, 'en').slice(0, DEFAULTS.length).map((x) => x.label), DEFAULTS.map((d) => d[1]));
  assert.throws(() => sheet(Array(61).fill({ section: 'personal', label: 'a', value: 'b' }), 'en'), RangeError); assert.equal(sheet([{ section: 'personal', label: 'a', value: 'x'.repeat(999) }], 'en').sections[0].rows[0][1].length, 300);
});
