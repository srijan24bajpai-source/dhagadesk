import { bonafide, PURPOSES } from '/tools/bonafide/bonafide.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), B = ['copy', 'pr'], d0 = new Date();
const F = ['lang', 'date', 'name', 'course', 'school', 'roll', 'father', 'year', 'head', 'place', 'purpose', 'other'];
for (const [k, en] of PURPOSES) { const o = document.createElement('option'); o.value = k; o.textContent = k === 'other' ? 'Something else' : en; $('purpose').append(o); }
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value])); $('out').lang = $('cert').lang = v.lang;
  try {
    const r = bonafide(v); $('out').textContent = r.letter; $('cert').textContent = r.certificate; $('m').textContent = ''; for (const b of B) $(b).disabled = false;
  } catch (e) { $('out').textContent = ''; $('cert').textContent = ''; $('m').textContent = ['name', 'course', 'school'].some((k) => $(k).value.trim()) ? e.message : ''; for (const b of B) $(b).disabled = true; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent + '\n\n' + $('cert').textContent); $('m').textContent = 'Copied'; } catch { $('m').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
$('pr').onclick = printPage; $('date').value = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())).toISOString().slice(0, 10); draw();
