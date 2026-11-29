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
export function receipts(v) {
  const tenant = t(v.tenant), landlord = t(v.landlord), address = t(v.address), pan = t(v.pan).toUpperCase();
  if (!tenant || !landlord) throw new RangeError('Enter the tenant and landlord names');
  if (tenant.length > 80 || landlord.length > 80) throw new RangeError('Keep names under 80 characters');
  if (!address) throw new RangeError('Enter the rented address');
  if (address.length > 200) throw new RangeError('Keep the address under 200 characters');
  if (pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) throw new RangeError('PAN looks like ABCDE1234F');
  const amt = t(v.amount);
  if (!/^\d{1,9}$/.test(amt) || +amt <= 0) throw new RangeError('Enter monthly rent in whole rupees, like 15000');
  const rent = +amt, words = inWords(rent) + ' Rupees Only';
  const months = monthList(v.start, v.count);
  const day = t(v.day);
  if (day && !/^(0?[1-9]|[12]\d|3[01])$/.test(day)) throw new RangeError('Paid on day must be from 1 to 31');
  // A short month uses its last day, so 31 never becomes "31 February".
  const paidOn = (r) => (day ? `${String(Math.min(+day, new Date(Date.UTC(r.year, r.month + 1, 0)).getUTCDate())).padStart(2, '0')} ${MONTHS[r.month]} ${r.year}` : '');
  return months.map((r, i) => ({
    no: i + 1, month: r.label, rent, words, paidOn: paidOn(r), mode: t(v.mode).slice(0, 30), tenant, landlord, address, pan,
    text: `Received ₹${rent.toLocaleString('en-IN')} (${words}) from ${tenant} as rent for ${address} for ${r.label}.`,
  }));
}
