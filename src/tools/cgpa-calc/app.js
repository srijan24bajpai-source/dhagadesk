import { cgpa, toPercent, needed } from '/tools/cgpa-calc/cgpa.js';
const $ = (i) => document.getElementById(i), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const rows = Array.from({ length: 4 }, () => ({ sgpa: '', credits: '' }));
function form() { $('rows').replaceChildren(...rows.map((r, i) => el('div', { className: 'grid' }, ...[['sgpa', `Semester ${i + 1} SGPA`], ['credits', 'Credits (optional)']].map(([k, l]) => el('label', {}, l, el('input', { value: r[k], inputMode: 'decimal', oninput: (e) => { r[k] = e.target.value; draw(); } })))))); }
function draw() {
  for (const k of ['out', 'det', 'pct', 'm', 'nout', 'nm']) $(k).textContent = '';
  const any = rows.some((r) => r.sgpa.trim() || r.credits.trim());
  try {
    const r = cgpa(rows, $('scale').value); $('out').textContent = `${r.cgpa} out of ${r.scale}`;
    $('det').textContent = `${r.semesters} semester${r.semesters === 1 ? '' : 's'}${r.credits === null ? ', all counted equally' : `, ${r.credits} credits`}`;
    if ($('mult').value.trim()) { try { $('pct').textContent = `Percentage: ${toPercent(r.cgpa, $('mult').value)}%`; } catch (e) { $('m').textContent = e.message; } }
  } catch (e) { $('m').textContent = any ? e.message : ''; }
  if ($('nc').value.trim() || $('tg').value.trim()) {
    try { const n = needed(rows, $('scale').value, $('nc').value, $('tg').value); $('nout').textContent = n.possible ? `You need an SGPA of ${n.need} or more` : `Not possible: you would need ${n.need}, above the scale of ${n.scale}`; } catch (e) { $('nm').textContent = e.message; }
  }
}
$('add').onclick = () => { if (rows.length < 20) { rows.push({ sgpa: '', credits: '' }); form(); } };
$('f').oninput = $('g').oninput = draw; $('f').onsubmit = $('g').onsubmit = (e) => e.preventDefault(); form(); draw();
