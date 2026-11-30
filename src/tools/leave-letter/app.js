import { TO, WHY, letter } from '/tools/leave-letter/letter.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), B = ['wa', 'copy', 'pr'], d0 = new Date(), today = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())).toISOString().slice(0, 10);
function lists() { const i = $('lang').value === 'hi' ? 1 : 0; for (const [id, map] of [['to', TO], ['why', WHY]]) { const v = $(id).value; $(id).replaceChildren(...Object.entries(map).map(([value, t]) => Object.assign(document.createElement('option'), { value, textContent: t[i] }))); if (v) $(id).value = v; } }
function draw() {
  const v = Object.fromEntries(['lang', 'to', 'place', 'why', 'other', 'from', 'till', 'name', 'detail'].map((k) => [k, $(k).value])); $('out').lang = v.lang;
  try { $('out').textContent = letter({ ...v, today }); $('m').textContent = ''; for (const b of B) $(b).disabled = false; }
  catch (e) { $('out').textContent = ''; $('m').textContent = e.message; $('m').className = 'msg'; for (const b of B) $(b).disabled = true; }
}
$('f').oninput = draw; $('lang').onchange = () => { lists(); draw(); }; $('f').onsubmit = (e) => e.preventDefault();
$('wa').onclick = () => { location.href = 'https://wa.me/?text=' + encodeURIComponent($('out').textContent); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent); $('m').textContent = 'Copied'; } catch { $('m').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
$('pr').onclick = printPage; lists(); $('from').value = today; draw();
