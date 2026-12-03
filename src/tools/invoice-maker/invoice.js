// Money is kept in whole paise. The user types every rate; nothing here states a tax rule.
const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const below100 = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : ''));
export function inWords(n) {
  if (!Number.isInteger(n) || n <= 0 || n > 999999999) throw new RangeError('Total must be a whole rupee amount above 0');
  const parts = [[Math.floor(n / 10000000), 'Crore'], [Math.floor(n / 100000) % 100, 'Lakh'], [Math.floor(n / 1000) % 100, 'Thousand']];
  const out = [];
  for (const [v, w] of parts) if (v) out.push(below100(v) + ' ' + w);
  if (Math.floor(n / 100) % 10) out.push(ONES[Math.floor(n / 100) % 10] + ' Hundred');
  if (n % 100) out.push(below100(n % 100));
  return out.join(' ');
}
const t = (v) => String(v ?? '').trim();
const paise = (v, name) => { const n = Number(v); if (t(v) === '' || !Number.isFinite(n) || n < 0 || n > 1e9) throw new RangeError(`Enter a valid ${name}`); return Math.round(n * 100); };
// Shape check only (15 characters in the usual pattern). It does not prove the number is registered.
export const gstinShape = (g) => /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(g);
export function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t(s)); if (!m) throw new RangeError('Choose the invoice date');
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (+m[1] < 2000 || +m[1] > 2100 || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) throw new RangeError('Choose a real invoice date');
  return d;
}
const iso = (d) => d.toISOString().slice(0, 10);
export const money = (p) => '₹' + (p / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// v: { kind: 'tax'|'supply', seller, sellerGstin, buyer, buyerGstin, no, date, dueDays, sameState: boolean, items: [{name, hsn, qty, rate, gst}], bank, terms }
export function invoice(v) {
  const kind = v.kind === 'supply' ? 'supply' : v.kind === 'tax' ? 'tax' : null; if (!kind) throw new RangeError('Choose the invoice type');
  const seller = t(v.seller), buyer = t(v.buyer), no = t(v.no);
  if (!seller) throw new RangeError('Enter your business name'); if (!buyer) throw new RangeError('Enter the customer name'); if (!no) throw new RangeError('Enter an invoice number');
  if (seller.length > 120 || buyer.length > 120 || no.length > 30) throw new RangeError('A name or number is too long');
  const sg = t(v.sellerGstin).toUpperCase(), bg = t(v.buyerGstin).toUpperCase();
  if (sg && !gstinShape(sg)) throw new RangeError('Your GSTIN should be 15 characters like 22AAAAA0000A1Z5'); if (bg && !gstinShape(bg)) throw new RangeError("The customer's GSTIN should be 15 characters like 22AAAAA0000A1Z5");
  const date = parseDate(v.date);
  const dueRaw = t(v.dueDays); let due = ''; if (dueRaw !== '') { const n = Number(dueRaw); if (!Number.isInteger(n) || n < 0 || n > 365) throw new RangeError('Due days must be 0 to 365'); due = iso(new Date(date.getTime() + n * 86400000)); }
  if (!Array.isArray(v.items) || !v.items.length) throw new RangeError('Add at least one item'); if (v.items.length > 40) throw new RangeError('Up to 40 items');
  const same = v.sameState !== false;
  const lines = v.items.map((i) => {
    const qty = Number(i.qty); if (!(qty > 0) || qty > 1e6) throw new RangeError('Enter a quantity above zero');
    let gst = 0; if (kind === 'tax') { gst = Number(i.gst); if (t(i.gst) === '' || !(gst >= 0 && gst <= 100)) throw new RangeError('Enter a GST rate from 0 to 100'); }
    const value = Math.round(paise(i.rate, 'rate') * qty);
    return { name: t(i.name) || 'Item', hsn: t(i.hsn).slice(0, 8), qty, rate: paise(i.rate, 'rate'), gst, value, tax: Math.round((value * gst) / 100) };
  });
  const sub = lines.reduce((s, l) => s + l.value, 0), tax = lines.reduce((s, l) => s + l.tax, 0), cgst = kind === 'tax' && same ? Math.floor(tax / 2) : 0;
  const sgst = kind === 'tax' && same ? tax - cgst : 0, igst = kind === 'tax' && !same ? tax : 0, exact = sub + tax;
  const total = Math.round(exact / 100) * 100, roundOff = total - exact;
  return { kind, seller, sellerGstin: sg, buyer, buyerGstin: bg, no, date: iso(date), due, lines, sub, cgst, sgst, igst, roundOff, total, words: inWords(total / 100) + ' Rupees Only', bank: t(v.bank).slice(0, 300), terms: t(v.terms).slice(0, 400) };
}
