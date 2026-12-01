import { build, plainText, MAX_ITEMS } from '/tools/resume/resume.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const jobs = [{ title: '', org: '', dates: '', points: '' }], schools = [{ degree: '', school: '', dates: '', grade: '' }];
const inp = (list, o, key, label, max, area) => el('label', {}, label, el(area ? 'textarea' : 'input', { value: o[key], maxLength: max, rows: 3, oninput: (e) => { o[key] = e.target.value; draw(); } }));
function lists() {
  $('jobs').replaceChildren(...jobs.map((j, n) => el('div', { className: 'bline' }, el('div', { className: 'grid' }, inp(jobs, j, 'title', 'Role or project', 80), inp(jobs, j, 'org', 'Company or place', 80)), inp(jobs, j, 'dates', 'Dates', 40), el('label', {}, 'What you did', el('small', {}, 'One point per line'), el('textarea', { value: j.points, rows: 3, oninput: (e) => { j.points = e.target.value; draw(); } })), el('button', { type: 'button', className: 'quiet', textContent: 'Remove this experience', onclick: () => { jobs.splice(n, 1); lists(); draw(); } }))));
  $('schools').replaceChildren(...schools.map((s, n) => el('div', { className: 'bline' }, el('div', { className: 'grid' }, inp(schools, s, 'degree', 'Course', 100), inp(schools, s, 'school', 'School or college', 100)), el('div', { className: 'grid' }, inp(schools, s, 'dates', 'Years', 40), inp(schools, s, 'grade', 'Marks or CGPA', 40)), el('button', { type: 'button', className: 'quiet', textContent: 'Remove this education', onclick: () => { schools.splice(n, 1); lists(); draw(); } }))));
}
function draw() {
  const v = Object.fromEntries(['name', 'role', 'phone', 'email', 'city', 'link', 'summary', 'skills'].map((k) => [k, $(k).value]));
  try {
    const r = build({ ...v, jobs, schools }), h = (t) => el('h3', { textContent: t });
    $('sheet').replaceChildren(el('h2', { textContent: r.name }), ...(r.role ? [el('p', { textContent: r.role })] : []), ...(r.contact.length ? [el('p', { textContent: r.contact.join(' | ') })] : []),
      ...(r.summary ? [h('Summary'), el('p', { textContent: r.summary })] : []), ...(r.skills.length ? [h('Skills'), el('p', { textContent: r.skills.join(', ') })] : []),
      ...(r.work.length ? [h('Experience'), ...r.work.flatMap((j) => [el('p', {}, el('strong', { textContent: [j.title, j.org].filter(Boolean).join(', ') }), j.dates ? ' (' + j.dates + ')' : ''), ...(j.points.length ? [el('ul', {}, ...j.points.map((p) => el('li', { textContent: p })))] : [])])] : []),
      ...(r.study.length ? [h('Education'), ...r.study.map((s) => el('p', { textContent: [s.degree, s.school].filter(Boolean).join(', ') + (s.dates ? ` (${s.dates})` : '') + (s.grade ? `, ${s.grade}` : '') }))] : []));
    $('tips').replaceChildren(...r.tips.map((t) => el('li', { textContent: t }))); $('m').textContent = ''; $('pr').disabled = $('copy').disabled = false; $('copy').dataset.text = plainText(r);
  } catch (e) { $('sheet').replaceChildren(el('p', { textContent: 'Your resume appears here.' })); $('tips').replaceChildren(); $('m').textContent = $('name').value || $('email').value || $('phone').value ? e.message : ''; $('pr').disabled = $('copy').disabled = true; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault();
$('addjob').onclick = () => { if (jobs.length >= MAX_ITEMS) { $('m').textContent = `Use up to ${MAX_ITEMS} entries`; return; } jobs.push({ title: '', org: '', dates: '', points: '' }); lists(); };
$('addschool').onclick = () => { if (schools.length >= MAX_ITEMS) { $('m').textContent = `Use up to ${MAX_ITEMS} entries`; return; } schools.push({ degree: '', school: '', dates: '', grade: '' }); lists(); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('copy').dataset.text); $('m').textContent = 'Copied'; } catch { $('m').textContent = 'Copy is blocked here. Use Print and save as PDF.'; } };
$('pr').onclick = printPage; lists(); draw();
