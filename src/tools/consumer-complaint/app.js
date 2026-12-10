import { complaint, KINDS } from '/tools/consumer-complaint/complaint.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), B = ['copy', 'pr'], d0 = new Date();
const F = ['lang', 'kind', 'date', 'name', 'mobile', 'place', 'addr', 'firm', 'item', 'ref', 'orderDate', 'amount', 'details', 'earlier'];
for (const [k, en] of KINDS) { const o = document.createElement('option'); o.value = k; o.textContent = en; $('kind').append(o); }
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value])); $('out').lang = v.lang;
  try { $('out').textContent = complaint(v).letter; $('m').textContent = ''; for (const b of B) $(b).disabled = false; }
  catch (e) { $('out').textContent = ''; $('m').textContent = ['name', 'firm', 'item', 'mobile', 'amount', 'orderDate'].some((k) => $(k).value.trim()) ? e.message : ''; for (const b of B) $(b).disabled = true; }
}
$('f').oninput = $('f').onchange = draw; $('f').onsubmit = (e) => e.preventDefault();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent); $('m').textContent = 'Copied'; } catch { $('m').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
$('pr').onclick = printPage; $('date').value = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())).toISOString().slice(0, 10); draw();
