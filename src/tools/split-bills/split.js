// Split bills. Money is kept in whole paise. Nothing here states a price or a rule: the user types every name and amount.
export function toPaise(v, label = 'Amount') {
  const s = String(v ?? '').trim();
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) throw new RangeError(`${label}: enter rupees, up to 2 decimals`);
  return Math.round(parseFloat(s) * 100);
}
export function money(p) {
  const neg = p < 0, a = Math.abs(p), r = Math.floor(a / 100), f = a % 100;
  return `${neg ? '-' : ''}₹${r.toLocaleString('en-IN')}${f ? '.' + String(f).padStart(2, '0') : ''}`;
}
// One name per line or comma. Spaces are tidied; the same name twice (any case) is refused.
export function parsePeople(text) {
  const names = String(text ?? '').split(/[\n,]/).map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const seen = new Set();
  for (const n of names) {
    if (n.length > 30) throw new RangeError(`Name "${n.slice(0, 12)}..." is too long (30 letters at most)`);
    const k = n.toLowerCase();
    if (seen.has(k)) throw new RangeError(`"${n}" is listed twice`);
    seen.add(k);
  }
  if (names.length < 2) throw new RangeError('Add at least 2 people');
  if (names.length > 20) throw new RangeError('Up to 20 people');
  return names;
}
// expenses: { what, payer, amount, among }. among is null (everyone) or a list of names.
// Blank rows are skipped. Paise left over after an even split go to people in turn, so no paisa is lost.
export function splitBills({ people, expenses }) {
  if (!Array.isArray(people) || people.length < 2) throw new RangeError('Add at least 2 people');
  if (!Array.isArray(expenses) || expenses.length > 200) throw new RangeError('Up to 200 expenses');
  const paid = new Map(people.map((n) => [n, 0])), share = new Map(people.map((n) => [n, 0]));
  const typed = expenses.map((e, i) => [e, i]).filter(([e]) => [e.what, e.amount].some((v) => String(v ?? '').trim() !== ''));
  if (!typed.length) throw new RangeError('Add at least one expense');
  let total = 0, turn = 0;
  const rows = typed.map(([e, i]) => {
    const what = String(e.what ?? '').trim();
    if (!what) throw new RangeError(`Expense ${i + 1}: enter what it was for`);
    if (what.length > 60) throw new RangeError(`Expense ${i + 1}: description is too long`);
    if (!paid.has(e.payer)) throw new RangeError(`Expense ${i + 1}: choose who paid`);
    const amount = toPaise(e.amount, `Expense ${i + 1} amount`);
    if (amount <= 0) throw new RangeError(`Expense ${i + 1}: amount must be above 0`);
    const among = e.among == null ? people.slice() : people.filter((n) => e.among.includes(n));
    if (!among.length) throw new RangeError(`Expense ${i + 1}: choose who shares it`);
    const base = Math.floor(amount / among.length), extra = amount - base * among.length;
    among.forEach((n, k) => share.set(n, share.get(n) + base + ((k + turn) % among.length < extra ? 1 : 0)));
    turn += 1; total += amount; paid.set(e.payer, paid.get(e.payer) + amount);
    return { what, payer: e.payer, amount, among };
  });
  const balances = people.map((n) => ({ name: n, paid: paid.get(n), share: share.get(n), net: paid.get(n) - share.get(n) }));
  const cred = balances.filter((b) => b.net > 0).map((b) => ({ n: b.name, v: b.net })), debt = balances.filter((b) => b.net < 0).map((b) => ({ n: b.name, v: -b.net }));
  const by = (a, b) => b.v - a.v || (a.n < b.n ? -1 : 1);
  const transfers = [];
  while (cred.length && debt.length) {
    cred.sort(by); debt.sort(by);
    const c = cred[0], d = debt[0], x = Math.min(c.v, d.v);
    transfers.push({ from: d.n, to: c.n, amount: x });
    c.v -= x; d.v -= x;
    if (!c.v) cred.shift();
    if (!d.v) debt.shift();
  }
  return { total, rows, balances, transfers };
}
export function summary(r) {
  const L = [`Bill split: total ${money(r.total)}`, ''];
  for (const b of r.balances) L.push(`${b.name}: paid ${money(b.paid)}, share ${money(b.share)}, ${b.net >= 0 ? 'gets back' : 'owes'} ${money(Math.abs(b.net))}`);
  L.push('', r.transfers.length ? 'To settle:' : 'Everyone is settled.');
  for (const t of r.transfers) L.push(`${t.from} pays ${t.to} ${money(t.amount)}`);
  return L.join('\n');
}
