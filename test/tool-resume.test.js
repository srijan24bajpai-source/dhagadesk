import test from 'node:test'; import assert from 'node:assert/strict'; import { build, plainText, tips } from '../src/tools/resume/resume.js';
const b = { name: ' Asha  Rao ', role: 'Data analyst', phone: '+91 98765 43210', email: 'asha@example.com', city: 'Pune', summary: 'Fresher.', skills: 'Excel, SQL, excel,\nPython;  Tally, Power BI', jobs: [{ title: 'Intern', org: 'Acme', dates: '2026', points: '- Cleaned 5000 rows\n\n* Built a report' }], schools: [{ degree: 'B.Com', school: 'XYZ College', dates: '2023-26', grade: '8.1 CGPA' }] };
test('builds a clean resume', () => {
  const r = build(b); assert.equal(r.name, 'Asha Rao'); assert.deepEqual(r.skills, ['Excel', 'SQL', 'excel', 'Python', 'Tally', 'Power BI']); assert.deepEqual(r.work[0].points, ['Cleaned 5000 rows', 'Built a report']); assert.equal(r.contact.length, 3); assert.deepEqual(r.tips, []);
  assert.match(plainText(r), /^Asha Rao\nData analyst\n\+91 98765 43210 \| asha@example.com \| Pune\n\nSUMMARY\nFresher\./); assert.match(plainText(r), /- Cleaned 5000 rows/); assert.match(plainText(r), /B\.Com, XYZ College \(2023-26\), 8\.1 CGPA/);
});
test('tips', () => {
  const r = build({ name: 'A' }); assert.ok(r.tips.length >= 4); assert.ok(r.tips.some((t) => /phone number or email/.test(t)));
  assert.ok(build({ ...b, jobs: [{ title: 'x', points: 'Helped customers' }] }).tips.some((t) => /number/.test(t))); assert.ok(tips({ contact: [1], summary: 'x'.repeat(400), skills: [], work: [], study: [] }).some((t) => /Shorten/.test(t)));
});
test('empty entries dropped, text kept as text', () => {
  const r = build({ ...b, jobs: [{}, { title: '<img src=x onerror=alert(1)>' }], schools: [{}, null] }); assert.equal(r.work.length, 1); assert.equal(r.work[0].title, '<img src=x onerror=alert(1)>'); assert.equal(r.study.length, 0);
});
test('bad input', () => {
  for (const x of [{ name: ' ' }, { name: undefined }, { email: 'nope' }, { phone: 'abc' }, { phone: '12' }, { jobs: 'x' }, { jobs: Array(13).fill({ title: 't' }) }]) assert.throws(() => build({ ...b, ...x }), RangeError);
  assert.equal(build({ ...b, name: 'x'.repeat(200) }).name.length, 80); assert.equal(build({ ...b, summary: 'y'.repeat(900) }).summary.length, 500);
});
