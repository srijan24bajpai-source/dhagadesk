import { weddingBudget, money, summary } from '/tools/wedding-budget/budget.js';
const $ = (i) => document.getElementById(i), K = 'dd.wedding';
const blank = () => ({ name: '', kind: 'fixed', amount: '', paid: '' });
let items = [blank()], top = { budget: '', guests: '', side: '' };
try {
  const s = JSON.parse(localStorage.getItem(K));
  if (s && Array.isArray(s.items) && s.items.length) { items = s.items.slice(0, 100).map((x) => ({ name: String(x.name ?? ''), kind: x.kind === 'perhead' ? 'perhead' : 'fixed', amount: String(x.amount ?? ''), paid: String(x.paid ?? '') })); for (const k of Object.keys(top)) top[k] = String(s.top?.[k] ?? ''); }
} catch {}
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
for (const k of Object.keys(top)) { $(k).value = top[k]; $(k).oninput = (e) => { top[k] = e.target.value; draw(); }; }
function form() {
  $('items').replaceChildren(...items.map((it, n) => {
    const inp = (label, key, o) => el('label', {}, label, el('input', { value: it[key], ...o, oninput: (e) => { it[key] = e.target.value; draw(); } }));
    const sel = el('select', { onchange: (e) => { it.kind = e.target.value; draw(); } }, el('option', { value: 'fixed', textContent: 'One amount', selected: it.kind === 'fixed' }), el('option', { value: 'perhead', textContent: 'Per guest', selected: it.kind === 'perhead' }));
    return el('div', { className: 'inv' }, inp(`Item ${n + 1}`, 'name', { maxLength: 60, placeholder: 'For example venue, food, decoration' }), el('div', { className: 'grid' }, inp('Amount, ₹', 'amount', { type: 'number', min: '0', step: 'any', inputMode: 'decimal' }), el('label', {}, 'Counted as', sel), inp('Paid so far, ₹', 'paid', { type: 'number', min: '0', step: 'any', inputMode: 'decimal' })), el('button', { type: 'button', className: 'quiet', textContent: 'Remove', disabled: items.length === 1, onclick: () => { items.splice(n, 1); form(); draw(); } }));
  }));
}
let last = null;
function draw() {
  try { localStorage.setItem(K, JSON.stringify({ top, items })); } catch {}
  for (const k of ['total', 'status', 'split']) $(k).textContent = '';
  $('rows').replaceChildren(); $('copy').disabled = true; last = null;
  const filled = items.filter((i) => i.name.trim() || i.amount);
  if (!top.budget || !filled.length) { $('m').textContent = 'Enter your budget, guests and at least one item.'; $('m').className = 'msg'; return; }
  try {
    const r = weddingBudget({ budget: top.budget, guests: top.guests || '0', items: filled, side: top.side }); last = r;
    $('total').textContent = `${money(r.cost)} of ${money(r.budget)}`;
    $('status').textContent = `${r.over ? `Over budget by ${money(-r.left)}` : `${money(r.left)} left in the budget`}. Paid ${money(r.paid)}, still to pay ${money(r.due)}.${r.guests ? ` About ${money(r.perGuest)} per guest.` : ''}`;
    if (r.side) $('split').textContent = `First family (${r.side.share}%): ${money(r.side.first)}. Second family (${100 - r.side.share}%): ${money(r.side.second)}.`;
    $('rows').replaceChildren(...r.rows.map((x) => el('tr', {}, ...[x.kind === 'perhead' ? `${x.name} (${money(x.unit)} x ${r.guests})` : x.name, money(x.cost), `${x.percent}%`, money(x.due)].map((v) => el('td', { textContent: v })))));
    $('m').textContent = r.over ? 'Costs are above your budget.' : 'Costs are within your budget.'; $('m').className = r.over ? 'msg bad' : 'msg good'; $('copy').disabled = false;
  } catch (e) { $('m').textContent = e.message; $('m').className = 'msg bad'; }
}
$('f').onsubmit = (e) => e.preventDefault(); $('add').onclick = () => { if (items.length < 100) items.push(blank()); form(); draw(); };
$('copy').onclick = async () => { if (!last) return; try { await navigator.clipboard.writeText(summary(last)); $('m').textContent = 'Summary copied.'; $('m').className = 'msg good'; } catch { $('m').textContent = 'Could not copy on this device.'; $('m').className = 'msg bad'; } };
form(); draw();
