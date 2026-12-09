import { toPaise, validDate, showDate, paiseWords, money } from '../expense-claim/claim.js';
export { money, paiseWords };
const t = (v) => String(v ?? '').trim();
export const MODES = ['Cash', 'UPI', 'Bank transfer', 'Cheque', 'Card', 'Other'];
/** v: { no, date, receiver, payer, amount, purpose, mode, ref, balance }. Throws RangeError. */
export function receipt(v) {
  const receiver = t(v.receiver), payer = t(v.payer), purpose = t(v.purpose), no = t(v.no), ref = t(v.ref), mode = t(v.mode), date = t(v.date);
  if (!receiver || !payer) throw new RangeError('Enter who received and who paid');
  if (receiver.length > 80 || payer.length > 80) throw new RangeError('Keep names under 80 characters');
  if (!purpose) throw new RangeError('Enter what the payment is for');
  if (purpose.length > 200) throw new RangeError('Keep the purpose under 200 characters');
  if (no.length > 30 || ref.length > 40) throw new RangeError('Keep the receipt number and reference short');
  if (!validDate(date)) throw new RangeError('Choose the date of payment');
  if (mode && !MODES.includes(mode)) throw new RangeError('Choose how it was paid');
  const amount = toPaise(v.amount, 'Amount');
  if (amount <= 0) throw new RangeError('Amount must be above 0');
  const bal = t(v.balance), balance = bal ? toPaise(bal, 'Balance due') : 0;
  return { no, date: showDate(date), receiver, payer, purpose, mode, ref, amount, words: paiseWords(amount), balance,
    text: `Received ${money(amount)} (${paiseWords(amount)}) from ${payer} towards ${purpose}.` };
}
