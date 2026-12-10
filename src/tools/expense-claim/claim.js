import { inWords, inr } from '../salary-slip/salary.js';
export { inr };
const t = (v) => String(v ?? '').trim();
// Whole rupees and up to 2 decimals, as paise. Throws RangeError.
export function toPaise(v, what) {
  const s = t(v).replace(/^(?:₹|rs\.?)\s*/i, '').replace(/,/g, '');
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) throw new RangeError(`${what}: type an amount like 450 or 450.50`);
  return Math.round(Number(s) * 100);
}
const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
export function validDate(s) {
  const m = DATE.exec(t(s)); if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return +m[1] >= 2000 && +m[1] <= 2100 && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}
export const showDate = (s) => { const m = DATE.exec(s); return `${m[3]}-${m[2]}-${m[1]}`; };
export function paiseWords(p) {
  if (p <= 0) return 'Zero Rupees Only';
  const r = Math.floor(p / 100), ps = p % 100;
  return (r ? inWords(r) + ' Rupees' : '') + (r && ps ? ' and ' : '') + (ps ? `${inWords(ps)} Paise` : '') + ' Only';
}
export const money = (p) => inr(p / 100);
/** v: { company, employee, designation, empId, purpose, from, to, advance, rows:[{date, kind, what, amount, receipt}] } */
export function claim(v) {
  const employee = t(v.employee), company = t(v.company), purpose = t(v.purpose);
  if (!employee) throw new RangeError('Enter the employee name');
  for (const k of ['company', 'employee', 'designation', 'empId']) if (t(v[k]).length > 80) throw new RangeError('Keep each field under 80 characters');
  if (purpose.length > 200) throw new RangeError('Keep the purpose under 200 characters');
  const from = t(v.from), to = t(v.to);
  for (const d of [from, to]) if (d && !validDate(d)) throw new RangeError('Check the claim dates');
  if (from && to && from > to) throw new RangeError('The claim end date is before the start date');
  const rows = [];
  for (const r of v.rows || []) {
    // The type select always has a value, so it does not count when deciding whether a row is empty.
    const blank = !t(r.date) && !t(r.what) && !t(r.amount) && !t(r.receipt); if (blank) continue;
    const what = t(r.what), kind = t(r.kind), receipt = t(r.receipt);
    if (!what) throw new RangeError('Say what each expense was for');
    if (what.length > 60 || kind.length > 30 || receipt.length > 30) throw new RangeError(`"${what.slice(0, 20)}": keep the text shorter`);
    if (!validDate(r.date)) throw new RangeError(`"${what.slice(0, 20)}": choose a valid date`);
    if (from && r.date < from || to && r.date > to) throw new RangeError(`"${what.slice(0, 20)}": date is outside the claim dates`);
    const amount = toPaise(r.amount, `"${what.slice(0, 20)}"`);
    if (amount <= 0) throw new RangeError(`"${what.slice(0, 20)}": amount must be above 0`);
    rows.push({ date: t(r.date), kind, what, amount, receipt });
  }
  if (!rows.length) throw new RangeError('Add at least one expense');
  if (rows.length > 60) throw new RangeError('At most 60 expense lines');
  rows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const advance = t(v.advance) ? toPaise(v.advance, 'Advance') : 0;
  const net = total - advance; // negative means the employee returns money
  const byKind = {}; for (const r of rows) { const k = r.kind || 'Other'; byKind[k] = (byKind[k] || 0) + r.amount; }
  return { company, employee, designation: t(v.designation), empId: t(v.empId), purpose, from, to, rows, total, advance, net,
    payable: Math.max(net, 0), toReturn: Math.max(-net, 0), byKind: Object.entries(byKind).map(([kind, amount]) => ({ kind, amount })),
    words: paiseWords(Math.abs(net)) };
}
