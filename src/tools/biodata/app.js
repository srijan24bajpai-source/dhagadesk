import { SECTIONS, startRows, relabel, sheet } from '/tools/biodata/biodata.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
let rows = startRows('en'), photo = '';
function form() {
  $('rows').replaceChildren(...rows.map((r, n) => el('div', { className: 'grid bline' },
    el('label', {}, 'Detail', el('input', { value: r.label, maxLength: 60, oninput: (e) => { r.label = e.target.value; draw(); } })),
    el('label', {}, 'What to show', el('input', { value: r.value, maxLength: 300, oninput: (e) => { r.value = e.target.value; draw(); } })),
    el('button', { type: 'button', className: 'quiet', textContent: 'Remove ' + (r.label || 'detail'), onclick: () => { rows.splice(n, 1); form(); draw(); } }))));
}
function draw() {
  $('nophoto').hidden = !photo;
  try {
    const s = sheet(rows, $('lang').value), top = $('top').value.trim();
    $('sheet').lang = $('lang').value;
    $('sheet').replaceChildren(...(top ? [el('p', { className: 'btop', textContent: top })] : []), el('h2', { textContent: s.title }), ...(photo ? [el('img', { src: photo, alt: 'Photo', className: 'bphoto' })] : []),
      ...s.sections.flatMap((x) => [el('h3', { textContent: x.title }), el('table', {}, el('tbody', {}, ...x.rows.map(([a, b]) => el('tr', {}, el('th', { scope: 'row', textContent: a }), el('td', { textContent: b })))))]));
    $('m').textContent = ''; $('pr').disabled = false;
  } catch (e) { $('sheet').replaceChildren(el('p', { textContent: 'Your biodata appears here.' })); $('m').textContent = ''; $('pr').disabled = true; }
}
$('lang').onchange = () => { rows = relabel(rows, $('lang').value); form(); draw(); };
$('top').oninput = draw; $('f').onsubmit = (e) => e.preventDefault();
for (const b of document.querySelectorAll('[data-add]')) b.onclick = () => { if (rows.length >= 60) { $('m').textContent = 'Use up to 60 details'; return; } const r = { section: b.dataset.add, label: '', value: '' }, last = rows.findLastIndex((x) => x.section === r.section); rows.splice(last < 0 ? rows.length : last + 1, 0, r); form(); draw(); };
$('photo').onchange = async () => {
  const f = $('photo').files[0]; if (!f) return;
  try { const i = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.width * k)); c.height = Math.max(1, Math.round(i.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); i.close(); photo = c.toDataURL('image/jpeg', 0.9); draw(); }
  catch { $('m').textContent = 'That file could not be opened as a picture. Use a JPG or PNG.'; }
};
$('nophoto').onclick = () => { photo = ''; $('photo').value = ''; draw(); }; $('pr').onclick = printPage; form(); draw();
