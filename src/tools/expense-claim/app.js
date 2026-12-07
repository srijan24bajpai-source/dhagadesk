import { claim, money, showDate } from '/tools/expense-claim/claim.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), F = ['company', 'employee', 'designation', 'empId', 'purpose', 'from', 'to', 'advance'];
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const KINDS = ['Travel', 'Local transport', 'Stay', 'Food', 'Fuel', 'Office', 'Other'];
function addRow() {
  const r = el('div', { className: 'grid xrow' },
    el('label', {}, 'Date', el('input', { type: 'date', className: 'x-date' })),
    el('label', {}, 'Type', el('select', { className: 'x-kind' })),
    el('label', {}, 'What for', el('input', { className: 'x-what', maxLength: 60 })),
    el('label', {}, '₹ Amount', el('input', { className: 'x-amount', inputMode: 'decimal', maxLength: 12 })),
    el('label', {}, 'Bill no.', el('input', { className: 'x-receipt', maxLength: 30 })),
    el('button', { type: 'button', textContent: 'Remove', onclick: () => { r.remove(); draw(); } }));
  const s = r.querySelector('select'); for (const k of KINDS) s.append(el('option', { value: k, textContent: k }));
  $('rows').append(r);
}
const rowsData = () => [...$('rows').children].map((r) => ({ date: r.querySelector('.x-date').value, kind: r.querySelector('.x-kind').value, what: r.querySelector('.x-what').value, amount: r.querySelector('.x-amount').value, receipt: r.querySelector('.x-receipt').value }));
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value])); v.rows = rowsData();
  try {
    const c = claim(v);
    const th = (a) => el('tr', {}, ...a.map((x) => el('th', { textContent: x })));
    const tr = (a) => el('tr', {}, ...a.map((x) => el('td', { textContent: x })));
    const tbl = el('div', { className: 'scroll' }, el('table', {}, th(['Date', 'Type', 'What for', 'Bill no.', 'Amount']), ...c.rows.map((r) => tr([showDate(r.date), r.kind, r.what, r.receipt, money(r.amount)]))));
    const lines = [`Total expenses: ${money(c.total)}`, c.advance ? `Advance received: ${money(c.advance)}` : '',
      c.toReturn ? `Employee returns: ${money(c.toReturn)}` : `Payable to employee: ${money(c.payable)}`].filter(Boolean).join('\n');
    $('sheet').replaceChildren(el('div', { className: 'rcpt' }, el('h2', { textContent: 'Expense claim' }),
      el('p', { className: 'pre', textContent: [c.company, `Employee: ${c.employee}`, c.designation && `Designation: ${c.designation}`, c.empId && `Employee ID: ${c.empId}`,
        (c.from || c.to) && `Period: ${c.from ? showDate(c.from) : '...'} to ${c.to ? showDate(c.to) : '...'}`, c.purpose && `Purpose: ${c.purpose}`].filter(Boolean).join('\n') }),
      tbl, el('p', { className: 'pre', textContent: 'By type\n' + c.byKind.map((k) => `${k.kind}: ${money(k.amount)}`).join('\n') }),
      el('p', { className: 'pre', textContent: lines }), el('p', { textContent: `Amount in words: ${c.words}` }),
      el('p', { textContent: 'Employee signature: ____________________   Approved by: ____________________' })));
    $('m').textContent = ''; $('pr').disabled = false;
  } catch (e) { $('sheet').replaceChildren(); $('pr').disabled = true; $('m').textContent = $('employee').value.trim() || rowsData().some((r) => r.what || r.amount) ? e.message : ''; }
}
$('f').oninput = draw; $('f').onchange = draw; $('f').onsubmit = (e) => e.preventDefault(); $('add').onclick = () => { addRow(); draw(); }; $('pr').onclick = printPage;
addRow(); draw();
