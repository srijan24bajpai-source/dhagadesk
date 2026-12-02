// Checks Razorpay.me payments against the price list. Pure logic; check-payments.mjs reads the file.
export function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); if (row.some((c) => c !== '')) rows.push(row); row = []; cell = ''; } else cell += ch;
  }
  row.push(cell); if (row.some((c) => c !== '')) rows.push(row);
  const head = rows.shift()?.map((h) => h.trim().toLowerCase()) ?? [];
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}
const pick = (r, ...keys) => { for (const k of keys) for (const h of Object.keys(r)) if (h === k || h.replace(/[^a-z]/g, '') === k.replace(/[^a-z]/g, '')) return r[h]; return ''; };
// Amounts in Razorpay reports are rupees; pass paise: true for raw API amounts.
export function check(rows, prices, { paise = false } = {}) {
  const list = Object.entries(prices).sort((a, b) => b[0].length - a[0].length);
  return rows.map((r) => {
    const id = pick(r, 'id', 'payment id', 'payment_id'), status = pick(r, 'status').toLowerCase(), cur = pick(r, 'currency') || 'INR';
    const raw = Number(String(pick(r, 'amount')).replace(/[₹,\s]/g, '')), amount = paise ? raw / 100 : raw, refunded = Number(String(pick(r, 'amount refunded', 'amount_refunded', 'refund amount') || 0).replace(/[₹,\s]/g, '')) || 0;
    const note = [pick(r, 'notes', 'note', 'description', 'comment')].join(' '), email = pick(r, 'email', 'customer email');
    const named = list.find(([n]) => new RegExp(`\\b${n.replace(/\s+/g, '\\s+')}\\b`, 'i').test(note))?.[0] ?? null, byAmount = list.find(([, p]) => p === amount)?.[0] ?? null;
    let verdict, action;
    if (!Number.isFinite(amount)) { verdict = 'UNREADABLE'; action = 'Open this payment in Razorpay and check it by hand.'; }
    else if (cur.toUpperCase() !== 'INR') { verdict = 'WRONG CURRENCY'; action = 'Do not deliver. Check in Razorpay.'; }
    else if (status !== 'captured') { verdict = 'NOT RECEIVED'; action = status === 'authorized' ? 'Money is held, not received yet. Wait; Razorpay captures or returns it.' : 'Do not deliver. No money came in.'; }
    else if (refunded > 0) { verdict = 'REFUNDED'; action = 'Do not deliver.'; }
    else if (named && prices[named] === amount) { verdict = 'OK'; action = `Deliver ${named}.`; }
    else if (named && amount < prices[named]) { verdict = 'TOO LITTLE'; action = `${named} costs ₹${prices[named]}, paid ₹${amount}. Ask for ₹${prices[named] - amount} more, or refund. Do not deliver yet.`; }
    else if (named && amount > prices[named]) { verdict = 'TOO MUCH'; action = `${named} costs ₹${prices[named]}, paid ₹${amount}. Refund ₹${amount - prices[named]} in Razorpay, then deliver.`; }
    else if (byAmount) { verdict = 'CHECK NOTE'; action = `Amount matches ${byAmount} but the note does not say so. Confirm with the buyer before delivering.`; }
    else { verdict = 'UNKNOWN AMOUNT'; action = 'Amount matches no price. Contact the buyer; refund if it was a mistake. Do not deliver yet.'; }
    return { id, amount, status, email, note: note.trim(), product: named ?? byAmount, verdict, action };
  });
}
