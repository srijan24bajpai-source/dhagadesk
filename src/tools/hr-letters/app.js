import { KINDS, letter } from '/tools/hr-letters/letters.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), B = ['copy', 'pr'], d0 = new Date(), today = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())).toISOString().slice(0, 10);
const F = ['lang', 'kind', 'company', 'address', 'name', 'role', 'issue', 'start', 'end', 'resign', 'pay', 'place', 'signer', 'signRole'];
function kinds() { const i = $('lang').value === 'hi' ? 1 : 0, v = $('kind').value; $('kind').replaceChildren(...Object.entries(KINDS).map(([value, t]) => Object.assign(document.createElement('option'), { value, textContent: t[i] }))); if (v) $('kind').value = v; }
function show() { const k = $('kind').value; for (const e of document.querySelectorAll('[data-for]')) e.hidden = !e.dataset.for.split(' ').includes(k); }
function draw() {
  show(); const v = Object.fromEntries(F.map((k) => [k, $(k).value])); $('out').lang = v.lang;
  try { $('out').textContent = letter(v); $('m').textContent = ''; for (const b of B) $(b).disabled = false; }
  catch (e) { $('out').textContent = ''; $('m').textContent = ['company', 'name', 'role'].some((k) => $(k).value.trim()) ? e.message : ''; for (const b of B) $(b).disabled = true; }
}
$('f').oninput = draw; $('lang').onchange = () => { kinds(); draw(); }; $('f').onsubmit = (e) => e.preventDefault();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent); $('m').textContent = 'Copied'; } catch { $('m').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
$('pr').onclick = printPage; kinds(); $('issue').value = today; draw();
