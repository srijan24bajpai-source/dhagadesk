import { receipt, MODES } from '/tools/payment-receipt/receipt.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), F = ['no', 'date', 'receiver', 'payer', 'amount', 'purpose', 'mode', 'ref', 'balance'];
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
for (const m of MODES) $('mode').append(el('option', { value: m, textContent: m }));
const d0 = new Date(); $('date').value = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())).toISOString().slice(0, 10);
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value]));
  try {
    const r = receipt(v);
    $('sheet').replaceChildren(el('h2', { textContent: 'Payment receipt' }), el('p', { className: 'pre', textContent: [r.no && `Receipt no: ${r.no}`, `Date: ${r.date}`].filter(Boolean).join('\n') }),
      el('p', { className: 'pre', textContent: r.text }), el('p', { className: 'pre', textContent: [r.mode && `Paid by: ${r.mode}`, r.ref && `Reference: ${r.ref}`, r.balance && `Balance still due: ${new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(r.balance / 100)}`, `Received by: ${r.receiver}`].filter(Boolean).join('\n') }),
      el('p', { textContent: 'Signature: ____________________' }));
    $('m').textContent = ''; $('pr').disabled = false;
  } catch (e) { $('sheet').replaceChildren(); $('pr').disabled = true; $('m').textContent = ['receiver', 'payer', 'amount', 'purpose'].some((k) => $(k).value.trim()) ? e.message : ''; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault(); $('pr').onclick = printPage; draw();
