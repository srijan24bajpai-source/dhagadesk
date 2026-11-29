import { receipts } from '/tools/rent-receipt/rent.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), F = ['tenant', 'landlord', 'address', 'amount', 'pan', 'start', 'count', 'day', 'mode'];
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const d0 = new Date(); $('start').value = `${d0.getFullYear() - (d0.getMonth() < 3 ? 1 : 0)}-04`;
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value]));
  try {
    const list = receipts(v);
    $('sheet').replaceChildren(...list.map((r) => el('div', { className: 'rcpt' }, el('h2', { textContent: `Rent receipt ${r.no}: ${r.month}` }),
      el('p', { textContent: r.text }), el('p', { className: 'pre', textContent: [r.paidOn && `Paid on: ${r.paidOn}`, r.mode && `Paid by: ${r.mode}`, `Landlord: ${r.landlord}`, r.pan && `Landlord PAN: ${r.pan}`].filter(Boolean).join('\n') }),
      el('p', { textContent: 'Landlord signature: ____________________' }))));
    $('m').textContent = ''; $('pr').disabled = false;
  } catch (e) { $('sheet').replaceChildren(); $('pr').disabled = true; $('m').textContent = F.slice(0, 4).some((k) => $(k).value.trim()) ? e.message : ''; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault(); $('pr').onclick = printPage; draw();
