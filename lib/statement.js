import { dueDate, interest, parseDate, iso } from '../src/tools/duedesk/calc.js';
const r2 = (n) => Math.round(n * 100) / 100;
const addMonths = (d, n) => { const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)); const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(d.getUTCDate(), last)); return t; };
// A spreadsheet must treat typed text as text, never as a formula.
const cell = (v) => { let s = String(v).replace(/[\r\n]+/g, ' ').slice(0, 120); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
export function statement(d) {
  const due = dueDate(d.accepted, d.agreedDays), r = interest({ amount: d.amount, due, asOf: d.asOf, bankRate: d.bankRate });
  if (!r.daysLate) throw new RangeError('This invoice is not overdue yet');
  if (r.months > 600) throw new RangeError('That date range is too long');
  const start = parseDate(due), rows = []; let bal = Number(d.amount);
  for (let i = 1; i <= r.months; i++) { const open = bal; bal = open * (1 + r.annualRate / 1200); rows.push([iso(addMonths(start, i - 1)), iso(addMonths(start, i)), r2(open), r2(bal) - r2(open), r2(bal)]); }
  if (r.restDays) rows.push([iso(addMonths(start, r.months)), d.asOf, r2(bal), r.total - r2(bal), r.total]);
  const head = [['Interest statement'], ['Invoice', d.invoice ?? ''], ['Client', d.client ?? ''], ['Amount', Number(d.amount)], ['Due date', due], ['Annual rate %', r.annualRate], []];
  const body = rows.map((x) => x.map((v) => (typeof v === 'number' ? v.toFixed(2) : v)));
  return [...head, ['From', 'To', 'Opening', 'Interest', 'Closing'], ...body, [], ['Total interest', r.interest.toFixed(2)], ['Total due', r.total.toFixed(2)], ['Estimate only. One bank rate is used for the whole period.']].map((x) => x.map((v) => cell(v)).join(',')).join('\r\n');
}
