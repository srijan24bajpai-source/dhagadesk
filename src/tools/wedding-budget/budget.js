// Wedding budget. Money is kept in whole paise. Nothing here states a price or a rule: the user types every amount.
export function toPaise(v, label = 'Amount') {
  const s = String(v ?? '').trim();
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) throw new RangeError(`${label}: enter rupees, up to 2 decimals`);
  return Math.round(parseFloat(s) * 100);
}
export function money(p) {
  const neg = p < 0, a = Math.abs(p), r = Math.floor(a / 100), f = a % 100;
  return `${neg ? '-' : ''}₹${r.toLocaleString('en-IN')}${f ? '.' + String(f).padStart(2, '0') : ''}`;
}
const count = (v, label, max) => {
  const s = String(v ?? '').trim();
  if (!/^\d+$/.test(s) || +s > max) throw new RangeError(`${label}: enter a whole number up to ${max.toLocaleString('en-IN')}`);
  return +s;
};
// items: { name, kind: 'fixed' | 'perhead', amount, paid }. Per-head items cost amount x guests.
// Fully blank rows are skipped, so item numbers in messages match the rows on screen.
// side: share of the cost paid by the first family, 0 to 100 (whole number).
export function weddingBudget({ budget, guests, items, side }) {
  const total = toPaise(budget, 'Total budget'), g = String(guests ?? '').trim() === '' ? 0 : count(guests, 'Guests', 100000);
  if (total <= 0) throw new RangeError('Total budget must be above 0');
  if (!Array.isArray(items) || items.length === 0) throw new RangeError('Add at least one item');
  if (items.length > 100) throw new RangeError('Up to 100 items');
  const share = side === '' || side == null ? null : count(side, 'First family share (%)', 100);
  let cost = 0, paid = 0;
  const typed = items.map((it, i) => [it, i]).filter(([it]) => [it.name, it.amount, it.paid].some((v) => String(v ?? '').trim() !== ''));
  if (!typed.length) throw new RangeError('Add at least one item');
  const rows = typed.map(([it, i]) => {
    const name = String(it.name ?? '').trim();
    if (!name) throw new RangeError(`Item ${i + 1}: enter a name`);
    if (name.length > 60) throw new RangeError(`Item ${i + 1}: name is too long`);
    if (it.kind !== 'fixed' && it.kind !== 'perhead') throw new RangeError(`Item ${i + 1}: choose fixed or per guest`);
    if (it.kind === 'perhead' && !g) throw new RangeError(`Guests: enter the number of guests, because Item ${i + 1} is counted per guest`);
    const unit = toPaise(it.amount, `Item ${i + 1} amount`), est = it.kind === 'perhead' ? unit * g : unit;
    const p = String(it.paid ?? '').trim() === '' ? 0 : toPaise(it.paid, `Item ${i + 1} paid`);
    if (est > 1e12) throw new RangeError(`Item ${i + 1}: amount is too large`);
    if (p > est) throw new RangeError(`Item ${i + 1}: paid ${money(p)} is more than its cost ${money(est)}`);
    cost += est; paid += p;
    return { name, kind: it.kind, unit, cost: est, paid: p, due: est - p };
  });
  rows.forEach((r) => { r.percent = Math.round((r.cost * 1000) / (cost || 1)) / 10; });
  const first = share === null ? null : Math.round((cost * share) / 100);
  return {
    budget: total, guests: g, cost, paid, due: cost - paid, left: total - cost, over: cost > total, rows,
    perGuest: g ? Math.round(cost / g) : 0, side: first === null ? null : { share, first, second: cost - first },
  };
}
export function summary(r) {
  const L = [`Wedding budget: ${money(r.budget)} for ${r.guests} guests`, ''];
  for (const x of r.rows) L.push(`${x.name}: ${money(x.cost)}${x.kind === 'perhead' ? ` (${money(x.unit)} x ${r.guests})` : ''}, paid ${money(x.paid)}, to pay ${money(x.due)}`);
  L.push('', `Total cost: ${money(r.cost)}`, `Paid so far: ${money(r.paid)}`, `Still to pay: ${money(r.due)}`, r.over ? `Over budget by ${money(-r.left)}` : `Within budget, ${money(r.left)} left`);
  if (r.side) L.push(`First family ${r.side.share}%: ${money(r.side.first)}; second family ${100 - r.side.share}%: ${money(r.side.second)}`);
  return L.join('\n');
}
