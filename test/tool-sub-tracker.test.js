import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { subscriptions, addMonths, nextCharge, toPaise, money, ics } from '../src/tools/sub-tracker/subs.js';
const T = '2026-12-04', it = (name, amount, cycle, first) => ({ name, amount, cycle, first });
test('month arithmetic keeps the day where it exists', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28'); assert.equal(addMonths('2028-01-31', 1), '2028-02-29'); assert.equal(addMonths('2026-11-15', 3), '2027-02-15'); assert.equal(addMonths('2026-12-31', 2), '2027-02-28');
  assert.equal(nextCharge('2026-01-31', 'monthly', '2026-03-01'), '2026-03-31'); assert.equal(nextCharge('2026-12-04', 'yearly', T), T); assert.equal(nextCharge('2025-12-03', 'yearly', T), '2027-12-03');
});
test('totals', () => {
  const r = subscriptions({ today: T, items: [it('A', '399', 'monthly', '2026-11-04'), it('B', '1499', 'yearly', '2026-12-11'), it('C', '600', 'quarterly', '2026-09-20')] });
  assert.equal(r.yearly, (399 * 12 + 1499 + 600 * 4) * 100); assert.equal(r.monthly, Math.round(r.yearly / 12));
  assert.deepEqual(r.rows.map((x) => x.name), ['A', 'B', 'C']); assert.deepEqual(r.rows.map((x) => x.next), ['2026-12-04', '2026-12-11', '2026-12-20']);
  assert.equal(r.rows[0].inDays, 0); assert.deepEqual(r.soon.map((x) => x.name), ['A', 'B']);
});
test('paise and money', () => {
  assert.equal(toPaise('199.5'), 19950); assert.equal(toPaise('0.07'), 7); assert.equal(money(39900), '₹399'); assert.equal(money(12345678), '₹1,23,456.78');
  const r = subscriptions({ today: T, items: [it('A', '99.99', 'monthly', T)] }); assert.equal(r.yearly, 9999 * 12);
});
test('bad input', () => {
  for (const a of ['', '0', '-5', 'abc', '1.234', '12345678', null]) assert.throws(() => toPaise(a), RangeError);
  for (const d of ['', '2026-02-30', '2026-13-01', '04-12-2026', '1999-01-01', undefined]) assert.throws(() => subscriptions({ today: T, items: [it('A', '10', 'monthly', d)] }), RangeError);
  assert.throws(() => subscriptions({ today: T, items: [it('', '10', 'monthly', T)] }), /name/); assert.throws(() => subscriptions({ today: T, items: [it('A', '10', 'weekly', T)] }), RangeError);
  assert.throws(() => subscriptions({ today: T, items: [] }), RangeError); assert.throws(() => subscriptions({ today: 'x', items: [it('A', '10', 'monthly', T)] }), RangeError);
  assert.throws(() => subscriptions({ today: T, items: Array(101).fill(it('A', '10', 'monthly', T)) }), RangeError); assert.throws(() => subscriptions({ today: T, items: [it('x'.repeat(61), '10', 'monthly', T)] }), RangeError);
});
test('calendar file escapes typed text', () => {
  const r = subscriptions({ today: T, items: [it('A,B;C\nEND:VEVENT', '100', 'yearly', '2026-12-10')] });
  const f = ics(r.rows, T), lines = f.split('\r\n');
  assert.equal(lines.filter((l) => l === 'BEGIN:VEVENT').length, 1); assert.equal(lines.filter((l) => l === 'END:VEVENT').length, 1);
  assert.ok(f.includes('SUMMARY:A\\,B\\;C END:VEVENT renews: ₹100')); assert.ok(f.includes('DTSTART;VALUE=DATE:20261210')); assert.ok(f.includes('RRULE:FREQ=YEARLY'));
});
test('calendar keeps day 29 to 31 charges in short months', () => {
  const r = subscriptions({ today: '2027-01-15', items: [it('M', '100', 'monthly', '2026-10-31'), it('Y', '100', 'yearly', '2024-02-29'), it('Q', '100', 'quarterly', '2026-11-30')] });
  const f = ics(r.rows, '2027-01-15'), starts = (n) => f.split('BEGIN:VEVENT').filter((e) => e.includes('SUMMARY:' + n)).map((e) => /DTSTART;VALUE=DATE:(\d+)/.exec(e)[1]);
  assert.ok(!f.includes('RRULE')); assert.deepEqual(starts('M').slice(0, 3), ['20270131', '20270228', '20270331']);
  assert.deepEqual(starts('Y').slice(0, 2), ['20270228', '20280229']); assert.deepEqual(starts('Q').slice(0, 2), ['20270228', '20270530']);
  const ok = subscriptions({ today: T, items: [it('D', '10', 'monthly', '2026-12-28')] }); assert.ok(ics(ok.rows, T).includes('RRULE:FREQ=MONTHLY'));
});
test('page uses no network or unsafe html', () => {
  const s = ['app.js', 'subs.js', 'index.html'].map((f) => readFileSync(new URL('../src/tools/sub-tracker/' + f, import.meta.url), 'utf8')).join('\n');
  assert.ok(!/innerHTML|fetch\(|XMLHttpRequest|https?:\/\/(?!www\.w3)/.test(s.replace('//-//', '')));
});
