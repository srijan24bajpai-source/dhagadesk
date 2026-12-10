import { rent, KINDS, writer } from '/tools/rent-letters/rent.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), B = ['copy', 'pr'], d0 = new Date();
const F = ['lang', 'kind', 'date', 'name', 'other', 'address', 'place', 'vacateOn', 'amount', 'issue', 'oldRent', 'newRent', 'from', 'period'];
for (const [k, , en] of KINDS) { const o = document.createElement('option'); o.value = k; o.textContent = en.replace(/^Request (to|for) (my |the |a )?/, '').replace(/^Notice (to|of) (a )?/, '').replace(/^./, (x) => x.toUpperCase()); $('kind').append(o); }
const SHOW = { vacate: ['g-vacate'], deposit: ['g-vacate', 'g-amount'], repair: ['g-issue'], increase: ['g-increase'], reminder: ['g-amount', 'g-period'] };
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value])); $('out').lang = v.lang;
  for (const g of ['g-vacate', 'g-amount', 'g-issue', 'g-increase', 'g-period']) $(g).hidden = !(SHOW[v.kind] || []).includes(g);
  $('otherLabel').textContent = writer(v.kind) === 'tenant' ? 'Landlord\'s name' : 'Tenant\'s name';
  try { $('out').textContent = rent(v).letter; $('m').textContent = ''; for (const b of B) $(b).disabled = false; }
  catch (e) { $('out').textContent = ''; $('m').textContent = ['name', 'other', 'address'].some((k) => $(k).value.trim()) ? e.message : ''; for (const b of B) $(b).disabled = true; }
}
$('f').oninput = $('f').onchange = draw; $('f').onsubmit = (e) => e.preventDefault();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent); $('m').textContent = 'Copied'; } catch { $('m').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
$('pr').onclick = printPage; $('date').value = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())).toISOString().slice(0, 10); draw();
