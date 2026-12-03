import { invoice, money } from '/tools/invoice-maker/invoice.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), K = 'dd.invoice', F = ['kind', 'state', 'seller', 'sellerGstin', 'buyer', 'buyerGstin', 'no', 'date', 'dueDays', 'bank', 'terms'];
const d0 = new Date(); $('date').value = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
const blank = () => ({ name: '', hsn: '', qty: 1, rate: '', gst: 18 });
let items = [blank()];
try { const s = JSON.parse(localStorage.getItem(K)); if (s && Array.isArray(s.items) && s.items.length) { items = s.items.slice(0, 40); for (const k of F) if (k !== 'date' && typeof s[k] === 'string') $(k).value = s[k]; } } catch {}
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
function form() {
  const tax = $('kind').value === 'tax';
  $('items').replaceChildren(...items.map((it, n) => {
    const inp = (label, key, o) => el('label', {}, label, el('input', { value: it[key], ...o, oninput: (e) => { it[key] = e.target.value; draw(); } }));
    const num = { type: 'number', min: '0', step: 'any', inputMode: 'decimal' };
    return el('div', { className: 'inv' }, inp(`Item ${n + 1}`, 'name', { maxLength: 80 }), el('div', { className: 'grid' }, inp('HSN or SAC', 'hsn', { maxLength: 8 }), inp('Quantity', 'qty', num), inp(tax ? 'Rate before GST, ₹' : 'Rate, ₹', 'rate', num), ...(tax ? [inp('GST, %', 'gst', num)] : [])), el('button', { type: 'button', className: 'quiet', textContent: 'Remove item', disabled: items.length === 1, onclick: () => { items.splice(n, 1); form(); draw(); } }));
  }));
}
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value])); try { localStorage.setItem(K, JSON.stringify({ ...v, items })); } catch {}
  const tax = v.kind === 'tax'; $('title').textContent = tax ? 'Tax invoice' : 'Bill of supply';
  try {
    const r = invoice({ ...v, sameState: v.state === '1', items });
    $('head').textContent = [`From: ${r.seller}`, r.sellerGstin && `GSTIN: ${r.sellerGstin}`, `To: ${r.buyer}`, r.buyerGstin && `Customer GSTIN: ${r.buyerGstin}`, `Invoice no: ${r.no}`, `Date: ${r.date}`, r.due && `Due date: ${r.due}`].filter(Boolean).join('\n');
    $('rows').replaceChildren(...r.lines.map((l) => el('tr', {}, ...[l.name + (l.hsn ? ` (${l.hsn})` : ''), l.qty, money(l.rate), tax ? l.gst + '%' : '-', money(l.value)].map((x) => el('td', { textContent: x })))));
    $('sums').textContent = [`Subtotal ${money(r.sub)}`, ...(tax ? (v.state === '1' ? [`CGST ${money(r.cgst)}`, `SGST ${money(r.sgst)}`] : [`IGST ${money(r.igst)}`]) : []), r.roundOff && `Round off ${money(r.roundOff)}`].filter(Boolean).join('\n');
    $('total').textContent = 'Total ' + money(r.total); $('words').textContent = r.words; $('bk').textContent = r.bank && `Pay to:\n${r.bank}`; $('t2').textContent = r.terms; $('m').textContent = ''; $('pr').disabled = false;
  } catch (e) { $('rows').replaceChildren(); $('head').textContent = $('sums').textContent = $('total').textContent = $('words').textContent = $('bk').textContent = $('t2').textContent = ''; $('pr').disabled = true; $('m').textContent = ['seller', 'buyer'].some((k) => v[k].trim()) ? e.message : ''; }
}
$('kind').addEventListener('change', form); $('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault(); $('add').onclick = () => { if (items.length < 40) items.push(blank()); form(); draw(); }; $('pr').onclick = printPage; form(); draw();
