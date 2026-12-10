const M = [['January', 'जनवरी'], ['February', 'फ़रवरी'], ['March', 'मार्च'], ['April', 'अप्रैल'], ['May', 'मई'], ['June', 'जून'], ['July', 'जुलाई'], ['August', 'अगस्त'], ['September', 'सितंबर'], ['October', 'अक्टूबर'], ['November', 'नवंबर'], ['December', 'दिसंबर']];
const c = (v, n) => String(v ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
export function day(s, what) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!d || d.toISOString().slice(0, 10) !== s || +m[1] < 2000 || +m[1] > 2100) throw new RangeError(`Enter ${what}`);
  return d;
}
export const fmt = (d, i = 0) => `${d.getUTCDate()} ${M[d.getUTCMonth()][i]} ${d.getUTCFullYear()}`;
// key, English label, Hindi label
export const KINDS = [['refund', 'Refund not received', 'रिफंड नहीं मिला'], ['defect', 'Defective or wrong product', 'खराब या गलत सामान मिला'],
  ['delay', 'Order not delivered', 'ऑर्डर डिलीवर नहीं हुआ'], ['service', 'Poor or incomplete service', 'सेवा खराब या अधूरी रही']];
const rs = (s) => { const t = c(s, 24).replace(/[,₹\s]/g, '').replace(/^rs\.?/i, ''); if (!t) return ''; if (!/^\d{1,9}(\.\d{1,2})?$/.test(t) || !(+t > 0)) throw new RangeError('Enter the amount in rupees, like 1500 or 1500.50'); const [a, b] = t.split('.'); const g = a.length > 3 ? a.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + a.slice(-3) : a; return g + (b && +b ? '.' + b.padEnd(2, '0') : ''); };
// Builds a plain complaint letter to a seller or service provider. It states no consumer law, deadline or penalty.
export function complaint(v) {
  const i = v.lang === 'hi' ? 1 : 0, k = KINDS.find((x) => x[0] === v.kind);
  if (!k) throw new RangeError('Choose what went wrong');
  const name = c(v.name, 80), firm = c(v.firm, 100), item = c(v.item, 120), place = c(v.place, 60), addr = c(v.addr, 200), ref = c(v.ref, 40);
  if (!name) throw new RangeError('Enter your name');
  if (!firm) throw new RangeError('Enter the seller or company name');
  if (!item) throw new RangeError('Enter what you bought or booked');
  const date = day(v.date, 'the date of the letter'), od = day(v.orderDate, 'the order or payment date');
  if (od > date) throw new RangeError('The order date is after the letter date');
  const mob = c(v.mobile, 20).replace(/[\s-]/g, '').replace(/^(\+91|91)(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(mob)) throw new RangeError('Enter a 10 digit mobile number starting with 6 to 9');
  const amt = rs(v.amount), more = c(v.details, 400);
  let eDate = null; const ed = c(v.earlier, 12);
  if (ed) { eDate = day(ed, 'the date of your earlier complaint, or leave it blank'); if (eDate < od || eDate > date) throw new RangeError('The earlier complaint date must be between the order date and the letter date'); }
  const refEn = ref ? ` (order or reference number ${ref})` : '', refHi = ref ? ` (ऑर्डर या संदर्भ संख्या ${ref})` : '';
  const paid = amt ? (i ? ` मैंने ₹${amt} का भुगतान किया था।` : ` I paid Rs ${amt}.`) : '';
  const bits = [];
  if (i) {
    bits.push(`मैंने ${fmt(od, 1)} को "${item}" के लिए आपसे ऑर्डर या भुगतान किया${refHi}।${paid}`);
    bits.push({ refund: 'सामान लौटाने या ऑर्डर रद्द करने के बाद भी मेरा रिफंड अभी तक नहीं मिला है।', defect: 'मुझे जो सामान मिला वह खराब या मेरे ऑर्डर से अलग है।', delay: 'मुझे यह ऑर्डर अभी तक नहीं मिला है।', service: 'सेवा समय पर या वादे के अनुसार पूरी नहीं हुई।' }[k[0]]);
  } else {
    bits.push(`I ordered or paid for "${item}" from you on ${fmt(od, 0)}${refEn}.${paid}`);
    bits.push({ refund: 'I have returned the item or cancelled the order, but my refund has not reached me.', defect: 'The item I received is defective or different from what I ordered.', delay: 'I have not received this order.', service: 'The service was not done on time or as promised.' }[k[0]]);
  }
  if (more) bits.push(more);
  if (eDate) bits.push(i ? `मैंने ${fmt(eDate, 1)} को इसकी शिकायत की थी, पर समस्या हल नहीं हुई।` : `I complained about this on ${fmt(eDate, 0)}, but it is still not solved.`);
  const ask = i ? { refund: `कृपया पूरा रिफंड${amt ? ` (₹${amt})` : ''} मेरे भुगतान के माध्यम में लौटाएँ।`, defect: 'कृपया सामान बदलें या पूरा रिफंड दें।', delay: `कृपया ऑर्डर तुरंत भेजें, या रद्द करके पूरा रिफंड${amt ? ` (₹${amt})` : ''} दें।`, service: 'कृपया सेवा पूरी करें, या उसका पैसा लौटाएँ।' }[k[0]]
    : { refund: `Please refund the full amount${amt ? ` (Rs ${amt})` : ''} to my original mode of payment.`, defect: 'Please replace the item or give me a full refund.', delay: `Please deliver the order at once, or cancel it and refund the full amount${amt ? ` (Rs ${amt})` : ''}.`, service: 'Please complete the service, or refund the money for it.' }[k[0]];
  const mobLine = i ? `संपर्क मोबाइल: ${mob}` : `Contact mobile: ${mob}`;
  const L = i ? [`दिनांक: ${fmt(date, 1)}`, '', 'सेवा में,', 'प्रबंधक / शिकायत अधिकारी', firm, '', `विषय: शिकायत: ${k[2]}${ref ? ` (${ref})` : ''}`, '', 'महोदय/महोदया,', '', ...bits, '', ask, 'कृपया इसका लिखित उत्तर दें।', '', 'धन्यवाद।', '', 'भवदीय,', '', '', name, place, addr, mobLine]
    : [`Date: ${fmt(date, 0)}`, '', 'To,', 'The Manager or Grievance Officer', firm, '', `Subject: Complaint: ${k[1]}${ref ? ` (${ref})` : ''}`, '', 'Respected Sir or Madam,', '', ...bits, '', ask, 'Please reply to me in writing.', '', 'Thank you.', '', 'Yours sincerely,', '', '', name, place, addr, mobLine];
  return { letter: L.filter((x, j) => !(x === '' && j && L[j - 1] === '' )).join('\n').replace(/\n{3,}/g, '\n\n').replace(/\n\n(?=\n|$)/g, '\n') };
}
