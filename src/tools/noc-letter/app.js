import { noc, PURPOSES } from '/tools/noc-letter/noc.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), B = ['copy', 'pr'], d0 = new Date();
const F = ['lang', 'date', 'name', 'desig', 'company', 'place', 'empId', 'dept', 'head', 'purpose', 'other', 'to', 'from', 'till'];
for (const [k, en] of PURPOSES) { const o = document.createElement('option'); o.value = k; o.textContent = k === 'other' ? 'Something else' : en; $('purpose').append(o); }
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value])); $('out').lang = $('cert').lang = v.lang;
  try {
    const r = noc(v); $('out').textContent = r.letter; $('cert').textContent = r.certificate; $('m').textContent = ''; for (const b of B) $(b).disabled = false;
  } catch (e) { $('out').textContent = ''; $('cert').textContent = ''; $('m').textContent = ['name', 'desig', 'company'].some((k) => $(k).value.trim()) ? e.message : ''; for (const b of B) $(b).disabled = true; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent + '\n\n' + $('cert').textContent); $('m').textContent = 'Copied'; } catch { $('m').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
$('pr').onclick = printPage; $('date').value = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())).toISOString().slice(0, 10); draw();
