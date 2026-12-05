import { dueDate, interest, inr, iso, reminder } from '/tools/duedesk/calc.js';
const $ = (i) => document.getElementById(i), K = 'kk.duedesk';
const box = $('noticeBox'); // absent in the Android build
let items = [], current = null; try { const x = JSON.parse(localStorage.getItem(K)); if (Array.isArray(x)) items = x; } catch {}
const today = () => { const d = new Date(); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };
const work = (i) => { const due = dueDate(i.accepted, i.agreedDays); return { ...i, due, ...interest({ amount: i.amount, due, asOf: today(), bankRate: i.bankRate }) }; };
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
function keep() { try { localStorage.setItem(K, JSON.stringify(items)); } catch { $('fm').textContent = 'This browser could not save your invoice. Free up storage or leave private mode.'; } }
function draw() {
  const rows = items.map((i) => { try { return work(i); } catch { return null; } });
  $('list').replaceChildren(...items.map((i, n) => {
    const w = rows[n]; const b = (label, fn) => el('button', { className: 'quiet', type: 'button', textContent: label, onclick: fn });
    const a = el('div', { className: 'row' });
    if (w) { a.append(b('Friendly reminder', () => show('friendly', i))); if (w.daysLate) a.append(b('Firm reminder', () => show('firm', i)), ...(box ? [b('Formal notice', () => formal(i))] : [])); }
    a.append(b('Delete', () => { if (confirm(`Delete invoice ${i.invoice}?`)) { items = items.filter((x) => x !== i); keep(); draw(); $('out').hidden = true; if (box) box.hidden = true; } }));
    return el('div', { className: 'inv' }, el('h3', { textContent: `${i.client}, ${i.invoice}` }), el('p', { textContent: !w ? 'These saved details are not valid. Delete this invoice and add it again.' : w.daysLate ? `${inr(w.amount)} due ${w.due}, ${w.daysLate} days late. Interest ${inr(w.interest)} at bank rate ${Number(w.bankRate)}%` : `${inr(w.amount)} due ${w.due}` }), a);
  }));
  $('tot').textContent = items.length ? inr(rows.reduce((s, w) => s + (w ? w.interest : 0), 0)) : '';
  $('cap').textContent = items.length ? 'interest so far, on top of what you are owed' : 'Nothing here yet. Add your first invoice to see the interest.';
}
function show(stage, i) { const w = work(i); $('text').textContent = reminder(stage, { ...w, seller: $('seller').value.trim() }); $('out').hidden = false; if (box) box.hidden = true; $('om').textContent = ''; $('out').scrollIntoView({ block: 'nearest' }); }
async function formal(i) { $('out').hidden = true; const m = await import('/tools/duedesk/pro.js'); m.open({ ...i, seller: $('seller').value, asOf: today() }); }
$('f').onsubmit = (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.agreedDays = d.agreedDays === '' ? '' : +d.agreedDays; d.amount = +d.amount; try { work(d); items.push(d); $('fm').textContent = ''; keep(); draw(); const r = e.target.bankRate.value; e.target.reset(); e.target.bankRate.value = r; } catch (x) { $('fm').textContent = x.message; } };
$('seller').value = localStorage.getItem(K + '.seller') || ''; $('seller').oninput = () => localStorage.setItem(K + '.seller', $('seller').value);
$('wa').onclick = () => { location.href = 'https://wa.me/?text=' + encodeURIComponent($('text').textContent); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('text').textContent); $('om').textContent = 'Message copied'; } catch { $('om').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
draw();
