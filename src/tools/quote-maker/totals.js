// Money is kept in whole paise.
const paise = (v, name) => { const n = Number(v); if (v === '' || !Number.isFinite(n) || n < 0 || n > 1e9) throw new RangeError(`Enter a valid ${name}`); return Math.round(n * 100); };
export function totals(items, sameState) {
  if (!items.length) throw new RangeError('Add at least one item');
  const lines = items.map((i) => {
    const qty = Number(i.qty), gst = Number(i.gst); if (!(qty > 0) || qty > 1e6) throw new RangeError('Enter a quantity above zero');
    if (i.gst === '' || !(gst >= 0 && gst <= 100)) throw new RangeError('Enter a GST rate from 0 to 100');
    const value = Math.round(paise(i.rate, 'rate') * qty); return { name: String(i.name || '').trim() || 'Item', qty, gst, rate: Number(i.rate), value, tax: Math.round((value * gst) / 100) };
  });
  const sub = lines.reduce((s, l) => s + l.value, 0), tax = lines.reduce((s, l) => s + l.tax, 0), cgst = sameState ? Math.floor(tax / 2) : 0;
  return { lines, sub, tax, cgst, sgst: sameState ? tax - cgst : 0, igst: sameState ? 0 : tax, total: sub + tax };
}
export const rs = (p) => '₹' + (p / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
