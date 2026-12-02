import { plan } from '/tools/study-planner/planner.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), F = ['subjects', 'start', 'hours', 'rest'];
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const n = new Date(); $('start').value = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value]));
  if (!v.subjects.trim()) { $('sheet').replaceChildren(); $('pr').disabled = true; $('m').textContent = 'Add your subjects and exam dates.'; $('m').className = 'msg'; return; }
  try {
    const r = plan(v);
    $('sheet').replaceChildren(el('h2', { textContent: 'Study timetable' }),
      el('p', { className: 'pre', textContent: r.totals.map((t) => `${t.subject}: exam ${t.exam}, ${t.hours} study hours`).join('\n') }),
      ...r.days.map((d) => el('div', { className: 'rcpt' }, el('strong', { textContent: d.label }),
        el('p', { className: 'pre', textContent: [d.exams.length && `EXAM: ${d.exams.join(', ')}`, d.rest && 'Rest day', ...d.blocks.map((b) => `${b.subject}: ${b.hours} h${b.revise ? ' (revise, exam tomorrow)' : ''}`)].filter(Boolean).join('\n') || 'No study planned' }))));
    $('m').textContent = `${r.days.length} days planned. Check the dates against your own notice.`; $('m').className = 'msg good'; $('pr').disabled = false;
  } catch (e) { $('sheet').replaceChildren(); $('pr').disabled = true; $('m').textContent = e.message; $('m').className = 'msg bad'; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault(); $('pr').onclick = printPage; draw();
