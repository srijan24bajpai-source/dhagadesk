import { totals, rs } from '/tools/quote-maker/totals.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), K = 'dd.quote', F = ['from', 'gstin', 'to', 'no', 'date', 'valid', 'state', 'terms'];
const d0 = new Date(); $('date').value = new Date(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate())).toISOString().slice(0, 10);
let items = [{ name: '', qty: 1, rate: '', gst: 18 }];
try { const s = JSON.parse(localStorage.getItem(K)); if (s && Array.isArray(s.items) && s.items.length) { items = s.items; for (const k of F) if (k !== 'date' && typeof s[k] === 'string') $(k).value = s[k]; } } catch {}
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
function form() {
  $('items').replaceChildren(...items.map((it, n) => {
    const inp = (label, key, o) => el('label', {}, label, el('input', { value: it[key], ...o, oninput: (e) => { it[key] = e.target.value; draw(); } }));
    const num = { type: 'number', min: '0', step: 'any', inputMode: 'decimal' };
    return el('div', { className: 'inv' }, inp(`Item ${n + 1}`, 'name', {}), el('div', { className: 'grid' }, inp('Quantity', 'qty', num), inp('Rate before GST, ₹', 'rate', num), inp('GST, %', 'gst', num)), el('button', { type: 'button', className: 'quiet', textContent: 'Remove item', disabled: items.length === 1, onclick: () => { items.splice(n, 1); form(); draw(); } }));
  }));
}
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value])); try { localStorage.setItem(K, JSON.stringify({ ...v, items })); } catch {}
  $('head').textContent = [v.from && `From: ${v.from}`, v.gstin && `GSTIN: ${v.gstin}`, v.to && `To: ${v.to}`, `No: ${v.no}`, `Date: ${v.date}`, v.valid && `Valid for ${v.valid} days`].filter(Boolean).join('\n'); $('t2').textContent = v.terms;
  try {
    const t = totals(items, v.state === '1');
    $('rows').replaceChildren(...t.lines.map((l) => el('tr', {}, ...[l.name, l.qty, rs(Math.round(l.rate * 100)), l.gst + '%', rs(l.value)].map((x) => el('td', { textContent: x })))));
    $('sums').textContent = [`Subtotal ${rs(t.sub)}`, ...(v.state === '1' ? [`CGST ${rs(t.cgst)}`, `SGST ${rs(t.sgst)}`] : [`IGST ${rs(t.igst)}`])].join('\n'); $('total').textContent = 'Total ' + rs(t.total); $('m').textContent = ''; $('pr').disabled = false;
  } catch (e) { $('rows').replaceChildren(); $('sums').textContent = $('total').textContent = ''; $('m').textContent = e.message; $('pr').disabled = true; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault(); $('add').onclick = () => { items.push({ name: '', qty: 1, rate: '', gst: 18 }); form(); draw(); }; $('pr').onclick = printPage; form(); draw();
