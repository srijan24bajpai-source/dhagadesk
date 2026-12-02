import test from 'node:test'; import assert from 'node:assert/strict';
import { plan, parseSubjects, parseDate, label } from '../src/tools/study-planner/planner.js';
const S = 'Maths, 20/02/2027, hard\nScience, 2027-02-25\nEnglish, 02/03/2027, easy';
const run = (o = {}) => plan({ subjects: S, start: '2027-02-10', hours: 4, ...o });
test('dates', () => {
  assert.equal(parseDate('29/02/2028') !== null, true); assert.equal(parseDate('29/02/2027'), null); assert.equal(parseDate('2027-13-01'), null); assert.equal(parseDate('abc'), null); assert.equal(parseDate(''), null);
  assert.equal(label(parseDate('20/02/2027')), 'Sat 20 Feb 2027');
});
test('parsing lines', () => {
  const r = parseSubjects(S); assert.deepEqual(r.map((x) => [x.name, x.level]), [['Maths', 3], ['Science', 2], ['English', 1]]);
  assert.equal(parseSubjects('Physics, Part 1, 3/3/2027')[0].name, 'Physics, Part 1');
  for (const bad of ['', 'Maths', 'Maths, notadate', ', 20/02/2027', 'x'.repeat(41) + ', 20/02/2027', Array(13).fill('A, 20/02/2027').join('\n')]) assert.throws(() => parseSubjects(bad), RangeError);
});
test('each study day uses exactly the hours, nothing after an exam', () => {
  const r = run(); const ends = { Maths: '2027-02-20', Science: '2027-02-25', English: '2027-03-02' };
  for (const d of r.days) {
    const sum = d.blocks.reduce((a, b) => a + b.hours, 0);
    const open = Object.values(ends).some((e) => parseDate(e) > d.date);
    assert.equal(sum, open ? 4 : 0);
    for (const b of d.blocks) assert.ok(d.date < parseDate(ends[b.subject]), `${b.subject} planned on or after its exam`);
  }
  assert.equal(r.days.length, 21); assert.equal(r.days.at(-1).exams[0], 'English');
});
test('hard gets more than easy, totals add up, revise flag on the day before', () => {
  const r = run(); const t = Object.fromEntries(r.totals.map((x) => [x.subject, x.hours]));
  assert.ok(t.Maths > t.English); assert.equal(Object.values(t).reduce((a, b) => a + b, 0), r.days.reduce((a, d) => a + d.blocks.reduce((x, b) => x + b.hours, 0), 0));
  const eve = r.days.find((d) => d.label.startsWith('Fri 19 Feb')); assert.ok(eve.blocks.find((b) => b.subject === 'Maths')?.revise ?? true);
  assert.ok(r.days.every((d) => d.blocks.every((b) => !b.revise || d.date === parseDate('2027-02-19') || d.date === parseDate('2027-02-24') || d.date === parseDate('2027-03-01'))));
});
test('rest day, never on an exam day', () => {
  const r = run({ rest: 0 }); const sun = r.days.filter((d) => d.label.startsWith('Sun'));
  assert.ok(sun.length >= 2); assert.ok(sun.every((d) => d.rest && !d.blocks.length));
  const r2 = plan({ subjects: 'A, 21/02/2027', start: '2027-02-15', hours: 2, rest: 0 }); assert.equal(r2.days.at(-1).rest, false); assert.deepEqual(r2.days.at(-1).exams, ['A']);
});
test('same subject twice and one day', () => {
  const r = plan({ subjects: 'Maths, 05/03/2027\nMaths, 10/03/2027', start: '2027-03-01', hours: 3 }); assert.equal(r.totals.length, 2);
  const d = plan({ subjects: 'A, 02/03/2027', start: '2027-03-01', hours: 1 }); assert.equal(d.days[0].blocks[0].hours, 1);
});
test('bad input', () => {
  for (const o of [{ hours: 0 }, { hours: 13 }, { hours: 2.5 }, { hours: 'x' }, { start: '' }, { start: '2028-03-01' }, { rest: 9 }, { start: '2026-01-01' }]) assert.throws(() => run(o), RangeError);
});
test('typed HTML stays text in the pure result', () => {
  const r = plan({ subjects: '<img src=x onerror=1>, 05/03/2027', start: '2027-03-01', hours: 2 }); assert.equal(r.totals[0].subject, '<img src=x onerror=1>');
});
