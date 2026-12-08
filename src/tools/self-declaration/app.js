import { declaration, KINDS, RELATIONS } from '/tools/self-declaration/declaration.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), B = ['copy', 'pr'], d0 = new Date();
const F = ['lang', 'date', 'place', 'name', 'relation', 'parent', 'kind', 'to', 'address', 'income', 'altName', 'other'];
for (const [k, en] of KINDS) { const o = document.createElement('option'); o.value = k; o.textContent = en; $('kind').append(o); }
for (const [k, en] of RELATIONS) { const o = document.createElement('option'); o.value = k; o.textContent = en; $('relation').append(o); }
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value])); $('out').lang = v.lang;
  try { $('out').textContent = declaration(v).text; $('m').textContent = ''; for (const b of B) $(b).disabled = false; }
  catch (e) { $('out').textContent = ''; $('m').textContent = $('name').value.trim() ? e.message : ''; for (const b of B) $(b).disabled = true; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent); $('m').textContent = 'Copied'; } catch { $('m').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
$('pr').onclick = printPage; $('date').value = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())).toISOString().slice(0, 10); draw();
