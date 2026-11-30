// Dates are YYYY-MM-DD, handled in UTC.
export function day(s, name) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!d || d.toISOString().slice(0, 10) !== s || +m[1] < 1900 || +m[1] > 2100) throw new RangeError(`Enter ${name}`);
  return d;
}
const add = (d, n) => { const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)); t.setUTCDate(Math.min(d.getUTCDate(), new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate())); return t; };
export function age(dob, on) {
  const a = day(dob, 'your date of birth'), b = day(on, 'the date to count up to'); if (b < a) throw new RangeError('The date to count up to is before your date of birth');
  let m = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth(); if (add(a, m) > b) m--;
  return { years: Math.floor(m / 12), months: m % 12, days: Math.round((b - add(a, m)) / 86400000), totalDays: Math.round((b - a) / 86400000) };
}
const whole = (v, name) => { if (v === '' || v === undefined || v === null) return null; const n = Number(v); if (!Number.isInteger(n) || n < 0 || n > 100) throw new RangeError(`${name} must be a whole number from 0 to 100`); return n; };
export function check({ dob, on, min, max, relax }) {
  const a = age(dob, on), lo = whole(min, 'Lowest age'), hi = whole(max, 'Highest age'), r = whole(relax, 'Extra years') || 0;
  if (lo !== null && hi !== null && lo > hi) throw new RangeError('Lowest age is above the highest age');
  if (lo === null && hi === null) return { ...a, result: 'none' };
  if (lo !== null && a.years < lo) return { ...a, result: 'under' };
  if (hi !== null) { const top = hi + r; if (a.years > top || (a.years === top && (a.months || a.days))) return { ...a, result: 'over' }; if (a.years === top) return { ...a, result: 'edge' }; }
  return { ...a, result: 'ok' };
}
