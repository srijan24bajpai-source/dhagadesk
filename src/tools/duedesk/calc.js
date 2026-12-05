// Late-payment maths for MSMED Act dues. Dates are YYYY-MM-DD strings, handled in UTC.
const DAY = 86400000;
export const DEFAULT_BANK_RATE = 6.25;
export const BANK_RATE_AS_OF = '4 December 2026';

export function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) throw new RangeError('Enter a valid date');
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (d.toISOString().slice(0, 10) !== s) throw new RangeError('Enter a valid date');
  return d;
}
export const iso = (d) => d.toISOString().slice(0, 10);

// Written terms are honoured up to 45 days; with no written terms it is 15.
export function dueDate(accepted, agreedDays) {
  const none = agreedDays === null || agreedDays === undefined || agreedDays === '';
  const days = none ? 15 : Number(agreedDays);
  if (!Number.isInteger(days) || days < 0) throw new RangeError('Agreed days must be a whole number, 0 or more');
  return iso(new Date(parseDate(accepted).getTime() + Math.min(days, 45) * DAY));
}

function addMonths(d, n) {
  const day = d.getUTCDate();
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
  const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(day, last));
  return t;
}

// Three times the bank rate, compounded at monthly rests; a part month earns simple daily interest.
export function interest({ amount, due, asOf, bankRate = DEFAULT_BANK_RATE }) {
  const p = Number(amount), b = Number(bankRate);
  if (!(p > 0) || !Number.isFinite(p)) throw new RangeError('Enter an amount above zero');
  if (!(b > 0) || b > 30) throw new RangeError('Enter a bank rate between 0 and 30');
  const start = parseDate(due), end = parseDate(asOf);
  const daysLate = Math.max(0, Math.round((end - start) / DAY));
  const annual = b * 3;
  let months = 0;
  while (addMonths(start, months + 1) <= end) months++;
  const balance = p * (1 + annual / 1200) ** months;
  const rest = daysLate ? Math.round((end - addMonths(start, months)) / DAY) : 0;
  const total = balance * (1 + (annual / 36500) * rest);
  return { daysLate, months, restDays: rest, annualRate: annual, interest: Math.round((total - p) * 100) / 100, total: Math.round(total * 100) / 100 };
}

export const inr = (n) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 });

export function reminder(stage, d) {
  const f = { friendly: `Hi ${d.client}, hope you're well. A quick note that invoice ${d.invoice} for ${inr(d.amount)} was due on ${d.due}. Could you tell me when to expect the payment? Thanks, ${d.seller}`,
    firm: `Hi ${d.client}, invoice ${d.invoice} for ${inr(d.amount)} is now ${d.daysLate} days past its due date of ${d.due}. Please pay it within 7 days, or write back today with a firm date. If there is a problem with the work or the invoice, tell me now so we can settle it. ${d.seller}` };
  if (!f[stage]) throw new RangeError('Unknown reminder');
  return f[stage].trim().replace(/, $/, "");
}
