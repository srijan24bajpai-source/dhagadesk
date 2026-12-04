import { subscriptions, money, ics, CYCLES } from '/tools/sub-tracker/subs.js';
const $ = (i) => document.getElementById(i), K = 'dd.subs', d0 = new Date();
const today = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`;
const LABEL = { monthly: 'Every month', quarterly: 'Every 3 months', halfyearly: 'Every 6 months', yearly: 'Every year' };
const blank = () => ({ name: '', amount: '', cycle: 'monthly', first: today });
let items = [blank()];
try { const s = JSON.parse(localStorage.getItem(K)); if (Array.isArray(s) && s.length) items = s.slice(0, 100).map((x) => ({ name: String(x.name ?? ''), amount: String(x.amount ?? ''), cycle: x.cycle in CYCLES ? x.cycle : 'monthly', first: String(x.first ?? today) })); } catch {}
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
function form() {
  $('items').replaceChildren(...items.map((it, n) => {
    const inp = (label, key, o) => el('label', {}, label, el('input', { value: it[key], ...o, oninput: (e) => { it[key] = e.target.value; draw(); } }));
    const sel = el('select', { onchange: (e) => { it.cycle = e.target.value; draw(); } }, ...Object.keys(CYCLES).map((c) => el('option', { value: c, textContent: LABEL[c], selected: c === it.cycle })));
    return el('div', { className: 'inv' }, inp(`Subscription ${n + 1}`, 'name', { maxLength: 60, placeholder: 'For example an AI app or OTT' }), el('div', { className: 'grid' }, inp('Amount, ₹', 'amount', { type: 'number', min: '0', step: 'any', inputMode: 'decimal' }), el('label', {}, 'Charged', sel), inp('Date of any one charge', 'first', { type: 'date' })), el('button', { type: 'button', className: 'quiet', textContent: 'Remove', disabled: items.length === 1, onclick: () => { items.splice(n, 1); form(); draw(); } }));
  }));
}
let last = null;
function draw() {
  try { localStorage.setItem(K, JSON.stringify(items)); } catch {}
  const filled = items.filter((i) => i.name.trim() || i.amount);
  try {
    if (!filled.length) throw Object.assign(new RangeError(''), { quiet: true });
    const r = subscriptions({ items: filled, today }); last = r;
    $('total').textContent = `${money(r.monthly)} a month, ${money(r.yearly)} a year`;
    $('soon').textContent = r.soon.length ? `Renewing in 7 days: ${r.soon.map((x) => `${x.name} (${x.inDays === 0 ? 'today' : x.inDays === 1 ? 'tomorrow' : 'in ' + x.inDays + ' days'})`).join(', ')}` : 'Nothing renews in the next 7 days.';
    $('rows').replaceChildren(...r.rows.map((x) => el('tr', {}, ...[x.name, `${money(x.paise)}, ${LABEL[x.cycle].toLowerCase()}`, x.next, money(x.perYear)].map((v) => el('td', { textContent: v })))));
    $('m').textContent = ''; $('cal').disabled = false;
  } catch (e) { last = null; $('total').textContent = $('soon').textContent = ''; $('rows').replaceChildren(); $('cal').disabled = true; $('m').textContent = e.quiet ? '' : e.message; }
}
$('f').onsubmit = (e) => e.preventDefault(); $('add').onclick = () => { if (items.length < 100) items.push(blank()); form(); draw(); };
$('cal').onclick = () => { if (!last) return; const a = el('a', { href: URL.createObjectURL(new Blob([ics(last.rows, today)], { type: 'text/calendar' })), download: 'subscription-reminders.ics' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
form(); draw();
