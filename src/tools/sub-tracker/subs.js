// Subscription costs and renewal dates. Money is kept in whole paise. Nothing here states a price or a rule: the user types every amount and date.
export const CYCLES = { monthly: 1, quarterly: 3, halfyearly: 6, yearly: 12 };
const pad = (n) => String(n).padStart(2, '0');
export function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? '').trim());
  if (!m) throw new RangeError('Enter a valid date');
  const [y, mo, d] = [+m[1], +m[2], +m[3]], t = new Date(Date.UTC(y, mo - 1, d));
  if (y < 2000 || y > 2100 || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) throw new RangeError('Enter a valid date');
  return { y, mo, d };
}
const fmt = (y, mo, d) => `${y}-${pad(mo)}-${pad(d)}`;
const days = (s) => { const p = parseDate(s); return Date.UTC(p.y, p.mo - 1, p.d) / 86400000; };
// Add months to the first date, keeping the day of the month where it exists (31 Jan + 1 month = 28 or 29 Feb).
export function addMonths(s, n) {
  const { y, mo, d } = parseDate(s), i = y * 12 + (mo - 1) + n, ny = Math.floor(i / 12), nm = (i % 12) + 1;
  return fmt(ny, nm, Math.min(d, new Date(Date.UTC(ny, nm, 0)).getUTCDate()));
}
export function toPaise(v) {
  const s = String(v ?? '').trim();
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) throw new RangeError('Enter the amount in rupees, up to 2 decimals');
  const p = Math.round(parseFloat(s) * 100);
  if (p <= 0) throw new RangeError('Amount must be above 0');
  return p;
}
function nextIndex(first, cycle, today) {
  const step = CYCLES[cycle]; if (!step) throw new RangeError('Choose how often it is charged');
  parseDate(first); parseDate(today);
  for (let k = 0; k < 2000; k++) { if (addMonths(first, k * step) >= today) return k; }
  throw new RangeError('Enter a valid date');
}
export function nextCharge(first, cycle, today) { return addMonths(first, nextIndex(first, cycle, today) * CYCLES[cycle]); }
export function subscriptions({ items, today }) {
  parseDate(today);
  if (!Array.isArray(items) || items.length === 0) throw new RangeError('Add at least one subscription');
  if (items.length > 100) throw new RangeError('Up to 100 subscriptions');
  let year = 0;
  const rows = items.map((it, i) => {
    const name = String(it.name ?? '').trim();
    if (!name) throw new RangeError(`Subscription ${i + 1}: enter a name`);
    if (name.length > 60) throw new RangeError(`Subscription ${i + 1}: name is too long`);
    let paise, next;
    try { paise = toPaise(it.amount); next = nextCharge(it.first, it.cycle, today); } catch (e) { throw new RangeError(`${name}: ${e.message}`); }
    const perYear = paise * (12 / CYCLES[it.cycle]); year += perYear;
    return { name, paise, cycle: it.cycle, first: String(it.first).trim(), next, inDays: days(next) - days(today), perYear, perMonth: Math.round(perYear / 12) };
  });
  rows.sort((a, b) => a.inDays - b.inDays || a.name.localeCompare(b.name));
  return { rows, yearly: year, monthly: Math.round(year / 12), soon: rows.filter((r) => r.inDays <= 7) };
}
export const money = (p) => '₹' + (p / 100).toLocaleString('en-IN', { minimumFractionDigits: p % 100 ? 2 : 0, maximumFractionDigits: 2 });
const esc = (s) => s.replace(/[\;,]/g, (c) => '\\' + c).replace(/[\r\n]+/g, ' ');
// A calendar file with one repeating event per subscription and an alarm a day before. It is made on the device and saved by the user.
export function ics(rows, today) {
  parseDate(today);
  const RULE = { monthly: 'FREQ=MONTHLY', quarterly: 'FREQ=MONTHLY;INTERVAL=3', halfyearly: 'FREQ=MONTHLY;INTERVAL=6', yearly: 'FREQ=YEARLY' };
  const out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Srijan Hub//Subscription tracker//EN'];
  const event = (r, i, date, rule) => {
    const d = date.replace(/-/g, '');
    out.push('BEGIN:VEVENT', `UID:sub-${i}-${d}@srijanhub`, `DTSTAMP:${today.replace(/-/g, '')}T000000Z`, `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${esc(`${r.name} renews: ${money(r.paise)}`)}`);
    if (rule) out.push(`RRULE:${rule}`);
    out.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(r.name)} renews tomorrow`, 'TRIGGER:-P1D', 'END:VALARM', 'END:VEVENT');
  };
  rows.forEach((r, i) => {
    // Calendars skip a repeat on a date that does not exist (RFC 5545), but the page moves day 29 to 31 to the month end.
    // So for those days, and 29 Feb, write one event per charge date instead of a repeating rule.
    if (parseDate(r.first).d >= 29) {
      const step = CYCLES[r.cycle], k0 = nextIndex(r.first, r.cycle, today), n = Math.max(1, Math.floor(36 / step));
      for (let k = 0; k < n; k++) event(r, i, addMonths(r.first, (k0 + k) * step));
    } else event(r, i, r.next, RULE[r.cycle]);
  });
  out.push('END:VCALENDAR');
  return out.join('\r\n') + '\r\n';
}
