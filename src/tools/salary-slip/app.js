import { slips, inr } from '/tools/salary-slip/salary.js';
import { printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), F = ['company', 'employee', 'designation', 'empId', 'pan', 'bank', 'address', 'earnings', 'deductions', 'start', 'count', 'days', 'paidDays'];
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const d0 = new Date(); $('start').value = `${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}`;
const rows = (a) => a.map((x) => `${x.name}: ${inr(x.amount)}`).join('\n') || 'None';
function draw() {
  const v = Object.fromEntries(F.map((k) => [k, $(k).value]));
  try {
    const list = slips(v);
    $('sheet').replaceChildren(...list.map((s) => el('div', { className: 'rcpt' }, el('h2', { textContent: `Salary slip: ${s.month}` }),
      el('p', { className: 'pre', textContent: [s.company, s.address].filter(Boolean).join('\n') }),
      el('p', { className: 'pre', textContent: [`Employee: ${s.employee}`, s.designation && `Designation: ${s.designation}`, s.empId && `Employee ID: ${s.empId}`, s.pan && `PAN: ${s.pan}`, s.bank && `Paid by: ${s.bank}`, s.days && `Working days: ${s.days}`, s.paid && `Days paid: ${s.paid}`].filter(Boolean).join('\n') }),
      el('p', { className: 'pre', textContent: `Earnings\n${rows(s.earnings)}\nTotal earnings: ${inr(s.gross)}` }),
      el('p', { className: 'pre', textContent: `Deductions\n${rows(s.deductions)}\nTotal deductions: ${inr(s.totalDeductions)}` }),
      el('p', { textContent: `Net pay: ${inr(s.net)} (${s.words})` }),
      el('p', { textContent: 'Employer signature: ____________________' }))));
    $('m').textContent = ''; $('pr').disabled = false;
  } catch (e) { $('sheet').replaceChildren(); $('pr').disabled = true; $('m').textContent = ['company', 'employee'].some((k) => $(k).value.trim()) ? e.message : ''; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault(); $('pr').onclick = printPage; draw();
