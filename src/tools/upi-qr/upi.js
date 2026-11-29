export function upiLink({ pa, pn, am, tn }) {
  pa = String(pa || '').trim(); pn = String(pn || '').trim(); tn = String(tn || '').trim(); am = String(am ?? '').trim();
  if (!/^[A-Za-z0-9._-]{2,256}@[A-Za-z][A-Za-z0-9.]{1,63}$/.test(pa)) throw new RangeError('Enter a UPI ID like name@bank');
  if (!pn) throw new RangeError('Enter the name to show'); if (pn.length > 50 || tn.length > 50) throw new RangeError('Keep the name and note under 50 characters');
  if (am && (!/^\d{1,7}(\.\d{1,2})?$/.test(am) || +am <= 0)) throw new RangeError('Enter an amount like 250 or 99.50');
  const e = encodeURIComponent;
  return `upi://pay?pa=${pa}&pn=${e(pn)}${am ? `&am=${(+am).toFixed(2)}` : ''}&cu=INR${tn ? `&tn=${e(tn)}` : ''}`;
}
