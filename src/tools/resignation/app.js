import { resignation, fmt, weekday } from '/tools/resignation/resign.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), B = ['copy', 'pr'], d0 = new Date();
const F = ['lang', 'submit', 'name', 'role', 'company', 'notice', 'last', 'boss', 'bossRole', 'reason'];
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value])); v.handover = $('handover').checked; $('out').lang = v.lang;
  try {
    const r = resignation(v); $('out').textContent = r.text; $('m').textContent = '';
    const i = v.lang === 'hi' ? 1 : 0; $('lastOut').textContent = `${fmt(r.last, i)} (${weekday(r.last, i)})`; for (const b of B) $(b).disabled = false;
  } catch (e) { $('out').textContent = ''; $('lastOut').textContent = ''; $('m').textContent = ['name', 'role', 'company'].some((k) => $(k).value.trim()) ? e.message : ''; for (const b of B) $(b).disabled = true; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent); $('m').textContent = 'Copied'; } catch { $('m').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
$('pr').onclick = printPage; $('submit').value = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())).toISOString().slice(0, 10); draw();
