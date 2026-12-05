import { parsePeople, splitBills, money, summary } from '/tools/split-bills/split.js';
const $ = (i) => document.getElementById(i), K = 'dd.split';
const blank = () => ({ what: '', payer: '', amount: '', among: null });
let items = [blank()], text = '';
try {
  const s = JSON.parse(localStorage.getItem(K));
  if (s && Array.isArray(s.items) && s.items.length) {
    text = String(s.text ?? '').slice(0, 800);
    items = s.items.slice(0, 200).map((x) => ({ what: String(x.what ?? ''), payer: String(x.payer ?? ''), amount: String(x.amount ?? ''), among: Array.isArray(x.among) ? x.among.map(String) : null }));
  }
} catch {}
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
let names = [], last = null;
const peopleNow = () => { try { return parsePeople(text); } catch { return []; } };
$('people').value = text;
$('people').oninput = (e) => { text = e.target.value; form(); draw(); };
function form() {
  names = peopleNow();
  $('items').replaceChildren(...items.map((it, n) => {
    const payer = names.includes(it.payer) ? it.payer : names[0];
    const sel = el('select', { onchange: (e) => { it.payer = e.target.value; draw(); } }, ...names.map((p) => el('option', { value: p, textContent: p, selected: p === payer })));
    const boxes = names.map((p) => el('label', { className: 'inline', style: 'display:flex;align-items:center;margin:.25rem 0' }, el('input', { type: 'checkbox', style: 'width:auto;margin:0 .5rem 0 0', checked: it.among == null || it.among.includes(p), onchange: (e) => {
      const cur = new Set(it.among == null ? names : it.among.filter((x) => names.includes(x)));
      if (e.target.checked) cur.add(p); else cur.delete(p);
      it.among = cur.size === names.length ? null : [...cur]; draw();
    } }), p));
    return el('div', { className: 'inv' },
      el('label', {}, `Expense ${n + 1}`, el('input', { value: it.what, maxLength: 60, placeholder: 'For example hotel, taxi, dinner', oninput: (e) => { it.what = e.target.value; draw(); } })),
      el('div', { className: 'grid' }, el('label', {}, 'Amount, ₹', el('input', { value: it.amount, type: 'number', min: '0', step: 'any', inputMode: 'decimal', oninput: (e) => { it.amount = e.target.value; draw(); } })), el('label', {}, 'Paid by', sel)),
      el('fieldset', {}, el('legend', { textContent: 'Shared by' }), ...boxes),
      el('button', { type: 'button', className: 'quiet', textContent: 'Remove', disabled: items.length === 1, onclick: () => { items.splice(n, 1); form(); draw(); } }));
  }));
}
function draw() {
  try { localStorage.setItem(K, JSON.stringify({ text, items })); } catch {}
  $('total').textContent = ''; $('pay').replaceChildren(); $('rows').replaceChildren(); $('copy').disabled = true; last = null;
  if (!text.trim() && !items.some((i) => i.what.trim() || i.amount)) { $('m').textContent = 'Add at least 2 people and one expense.'; $('m').className = 'msg'; return; }
  try {
    const people = parsePeople(text);
    const expenses = items.map((i) => ({ what: i.what, amount: i.amount, payer: people.includes(i.payer) ? i.payer : people[0], among: i.among == null ? null : i.among.filter((x) => people.includes(x)) }));
    const r = splitBills({ people, expenses }); last = r;
    $('total').textContent = `Total spent ${money(r.total)}`;
    $('pay').replaceChildren(...(r.transfers.length ? r.transfers.map((t) => el('p', { textContent: `${t.from} pays ${t.to} ${money(t.amount)}` })) : [el('p', { textContent: 'Everyone is settled.' })]));
    $('rows').replaceChildren(...r.balances.map((b) => el('tr', {}, ...[b.name, money(b.paid), money(b.share), b.net === 0 ? 'Settled' : `${b.net > 0 ? 'Gets back' : 'Owes'} ${money(Math.abs(b.net))}`].map((v) => el('td', { textContent: v })))));
    $('m').textContent = `${r.transfers.length} payment${r.transfers.length === 1 ? '' : 's'} settle${r.transfers.length === 1 ? 's' : ''} everyone.`; $('m').className = 'msg good'; $('copy').disabled = false;
  } catch (e) { $('m').textContent = e.message; $('m').className = 'msg bad'; }
}
$('f').onsubmit = (e) => e.preventDefault(); $('add').onclick = () => { if (items.length < 200) items.push(blank()); form(); draw(); };
$('copy').onclick = async () => { if (!last) return; try { await navigator.clipboard.writeText(summary(last)); $('m').textContent = 'Summary copied.'; $('m').className = 'msg good'; } catch { $('m').textContent = 'Could not copy on this device.'; $('m').className = 'msg bad'; } };
form(); draw();
