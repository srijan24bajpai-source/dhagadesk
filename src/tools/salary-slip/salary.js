const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const below100 = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : ''));
const below1000 = (n) => (n >= 100 ? ONES[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' ' + below100(n % 100) : '') : below100(n));
// Whole rupees in the Indian system (thousand, lakh, crore). Up to 99,99,99,999.
export function inWords(n) {
  if (!Number.isInteger(n) || n <= 0 || n > 999999999) throw new RangeError('Enter a whole rupee amount above 0');
  const parts = [[Math.floor(n / 10000000), 'Crore'], [Math.floor(n / 100000) % 100, 'Lakh'], [Math.floor(n / 1000) % 100, 'Thousand'], [Math.floor(n / 100) % 10, 'Hundred']];
  const out = [];
  for (const [v, w] of parts) if (v) out.push(below100(v) + ' ' + w);
  if (n % 100) out.push(below100(n % 100));
  return out.join(' ');
}

export function monthList(start, count) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(start || ''));
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[1] < 2000 || +m[1] > 2100) throw new RangeError('Choose the first month');
  const c = Number(count);
  if (!Number.isInteger(c) || c < 1 || c > 12) throw new RangeError('Choose 1 to 12 months');
  let y = +m[1], mo = +m[2] - 1;
  return Array.from({ length: c }, () => { const r = { year: y, month: mo, label: MONTHS[mo] + ' ' + y }; if (++mo > 11) { mo = 0; y++; } return r; });
}
const t = (v) => String(v ?? '').trim();
// "Basic, 20000" or "Basic: 20000" per line. Returns [{name, amount}]. Amounts are whole rupees or paise (up to 2 decimals).
export function parseLines(text, what) {
  const out = [];
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    const m = /^(.*?)[\s]*[,:=\t][\s]*(?:₹|rs\.?)?\s*([\d,]+(?:\.\d{1,2})?)$/i.exec(line);
    if (!m || !m[1].trim()) throw new RangeError(`${what}: write each line like "Basic, 20000" (${line.slice(0, 30)})`);
    const name = m[1].trim(), amount = Number(m[2].replace(/,/g, ''));
    if (name.length > 40) throw new RangeError(`${what}: keep each name under 40 characters`);
    if (!Number.isFinite(amount) || amount < 0 || amount > 999999999) throw new RangeError(`${what}: amount looks wrong (${name})`);
    out.push({ name, amount: Math.round(amount * 100) / 100 });
  }
  if (out.length > 15) throw new RangeError(`${what}: at most 15 lines`);
  return out;
}
const sum = (a) => Math.round(a.reduce((s, x) => s + x.amount * 100, 0)) / 100;
export const inr = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
export function slips(v) {
  const company = t(v.company), employee = t(v.employee);
  if (!company || !employee) throw new RangeError('Enter the company and employee names');
  for (const k of ['company', 'employee', 'designation', 'empId', 'pan', 'bank']) if (t(v[k]).length > 80) throw new RangeError('Keep each field under 80 characters');
  if (t(v.address).length > 200) throw new RangeError('Keep the address under 200 characters');
  const earnings = parseLines(v.earnings, 'Earnings'), deductions = parseLines(v.deductions, 'Deductions');
  if (!earnings.length) throw new RangeError('Add at least one earning, like "Basic, 20000"');
  const gross = sum(earnings), ded = sum(deductions), net = Math.round((gross - ded) * 100) / 100;
  if (gross <= 0) throw new RangeError('Total earnings must be above 0');
  if (net < 0) throw new RangeError('Deductions are more than earnings');
  const months = monthList(v.start, v.count);
  const days = t(v.days), paid = t(v.paidDays);
  if (days && (!/^\d{1,2}$/.test(days) || +days < 1 || +days > 31)) throw new RangeError('Working days must be 1 to 31');
  if (paid && (!/^\d{1,2}(\.5)?$/.test(paid) || +paid > 31)) throw new RangeError('Days paid must be 0 to 31, like 26 or 25.5');
  if (days && paid && +paid > +days) throw new RangeError('Days paid cannot be more than working days');
  const words = Math.floor(net) > 0 ? inWords(Math.floor(net)) + ' Rupees' + (net % 1 ? ` and ${Math.round((net % 1) * 100)} Paise` : '') + ' Only' : 'Zero Rupees Only';
  return months.map((m, i) => ({ no: i + 1, month: m.label, company, address: t(v.address), employee, designation: t(v.designation), empId: t(v.empId),
    pan: t(v.pan).toUpperCase(), bank: t(v.bank), days, paid, earnings, deductions, gross, totalDeductions: ded, net, words }));
}
