const M = [['January', 'जनवरी'], ['February', 'फ़रवरी'], ['March', 'मार्च'], ['April', 'अप्रैल'], ['May', 'मई'], ['June', 'जून'], ['July', 'जुलाई'], ['August', 'अगस्त'], ['September', 'सितंबर'], ['October', 'अक्टूबर'], ['November', 'नवंबर'], ['December', 'दिसंबर']];
const c = (v, n) => String(v ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
export function day(s, what) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!d || d.toISOString().slice(0, 10) !== s || +m[1] < 2000 || +m[1] > 2100) throw new RangeError(`Enter ${what}`);
  return d;
}
export const fmt = (d, i = 0) => `${d.getUTCDate()} ${M[d.getUTCMonth()][i]} ${d.getUTCFullYear()}`;
// Whole rupees with Indian digit grouping, e.g. 1234567 -> 12,34,567. Paise are not accepted.
export function rupees(s, what) {
  const t = String(s ?? '').replace(/[,\s₹]/g, '').replace(/^rs\.?/i, '');
  if (!/^\d{1,9}$/.test(t) || +t <= 0) throw new RangeError(`Enter ${what} in whole rupees`);
  const n = String(+t), l = n.slice(-3), r = n.slice(0, -3);
  return 'Rs. ' + (r ? r.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' : '') + l;
}
// key, who writes (tenant or landlord), English subject, Hindi subject
export const KINDS = [['vacate', 'tenant', 'Notice to vacate the rented premises', 'किराये का परिसर खाली करने की सूचना'],
  ['deposit', 'tenant', 'Request to return my security deposit', 'सिक्योरिटी डिपॉज़िट वापस करने हेतु निवेदन'],
  ['repair', 'tenant', 'Request to repair the rented premises', 'किराये के परिसर की मरम्मत हेतु निवेदन'],
  ['increase', 'landlord', 'Notice of change in rent', 'किराये में बदलाव की सूचना'],
  ['reminder', 'landlord', 'Reminder for unpaid rent', 'बकाया किराये के लिए अनुस्मारक']];
export const writer = (k) => (KINDS.find((x) => x[0] === k) || [])[1];
// Builds a plain letter between tenant and landlord. It states no tenancy law, notice period, deposit limit or rent cap:
// every date and amount is typed by the person writing, who should check their own rent agreement.
export function rent(v) {
  const i = v.lang === 'hi' ? 1 : 0;
  const k = KINDS.find((x) => x[0] === v.kind);
  if (!k) throw new RangeError('Choose what the letter is for');
  const me = c(v.name, 80), other = c(v.other, 80), addr = c(v.address, 240), place = c(v.place, 60);
  if (!me) throw new RangeError('Enter your name');
  if (!other) throw new RangeError(k[1] === 'tenant' ? 'Enter the landlord\'s name' : 'Enter the tenant\'s name');
  if (!addr) throw new RangeError('Enter the address of the rented premises');
  const date = day(v.date, 'the date of the letter');
  const to = k[1] === 'tenant' ? (i ? 'मकान मालिक' : 'Landlord') : (i ? 'किरायेदार' : 'Tenant');
  const bits = [];
  if (k[0] === 'vacate') {
    const t = day(v.vacateOn, 'the date you will vacate');
    if (t < date) throw new RangeError('The vacating date is before the letter date');
    bits.push(i ? `मैं ${fmt(t, 1)} को उक्त परिसर खाली कर दूँगा/दूँगी। कृपया इस तिथि को मेरी सूचना मानें और परिसर की जाँच के लिए समय बताएँ।` : `I will vacate the above premises on ${fmt(t, 0)}. Please accept this as my notice and tell me a time to hand over the premises.`);
    bits.push(i ? 'कृपया मेरा सिक्योरिटी डिपॉज़िट खाली करने के समय या तय अवधि में वापस करें।' : 'Please return my security deposit at the time of handover or within the period agreed in our rent agreement.');
  } else if (k[0] === 'deposit') {
    const a = rupees(v.amount, 'the deposit amount');
    const t = c(v.vacateOn, 12) ? day(v.vacateOn, 'the date you vacated') : null;
    if (t && t > date) throw new RangeError('The vacating date is after the letter date. Leave it blank if you have not vacated yet');
    bits.push(i ? `मैंने ${a} सिक्योरिटी डिपॉज़िट जमा किया था${t ? ` और ${fmt(t, 1)} को परिसर खाली कर दिया है` : ''}। कृपया यह राशि मुझे वापस करें। यदि कोई कटौती है तो कृपया उसका विवरण दें।` : `I had paid a security deposit of ${a}${t ? ` and I vacated the premises on ${fmt(t, 0)}` : ''}. Please return this amount to me. If you deduct anything, please send me the details.`);
  } else if (k[0] === 'repair') {
    const p = c(v.issue, 240);
    if (!p) throw new RangeError('Describe what needs repair');
    bits.push(i ? `परिसर में यह समस्या है: ${p}। कृपया इसकी मरम्मत करवाएँ या मुझे बताएँ कि मैं क्या करूँ।` : `There is a problem in the premises: ${p}. Please get it repaired, or tell me how you would like to proceed.`);
  } else if (k[0] === 'increase') {
    const o = rupees(v.oldRent, 'the present monthly rent'), n = rupees(v.newRent, 'the new monthly rent'), f = day(v.from, 'the date the new rent starts');
    if (f < date) throw new RangeError('The new rent starts before the letter date');
    bits.push(i ? `आपका वर्तमान मासिक किराया ${o} है। ${fmt(f, 1)} से मासिक किराया ${n} होगा। शेष शर्तें किरायानामे के अनुसार रहेंगी।` : `Your present monthly rent is ${o}. From ${fmt(f, 0)}, the monthly rent will be ${n}. All other terms stay as in our rent agreement.`);
  } else {
    const a = rupees(v.amount, 'the unpaid amount'), p = c(v.period, 60);
    if (!p) throw new RangeError('Enter the month or months unpaid');
    bits.push(i ? `${p} का किराया ${a} अभी तक प्राप्त नहीं हुआ है। कृपया शीघ्र भुगतान करें। यदि भुगतान हो चुका है तो कृपया रसीद या लेन-देन का विवरण भेजें।` : `The rent for ${p}, ${a}, has not reached me yet. Please pay it soon. If you have already paid, please send me the receipt or transaction details.`);
  }
  const L = i ? [`दिनांक: ${fmt(date, 1)}`, '', 'सेवा में,', `श्री/श्रीमती ${other}`, `(${to})`, place, '', `विषय: ${k[3]}`, '', 'महोदय/महोदया,', '', `संदर्भ: किराये का परिसर, ${addr}।`, ...bits, '', 'धन्यवाद।', '', 'भवदीय,', '', '', me]
    : [`Date: ${fmt(date, 0)}`, '', 'To,', other, `(${to})`, place, '', `Subject: ${k[2]}`, '', 'Dear Sir or Madam,', '', `Reference: rented premises at ${addr}.`, ...bits, '', 'Thank you.', '', 'Yours sincerely,', '', '', me];
  return { letter: L.filter((x, j) => !(x === '' && L[j - 1] === '')).join('\n').replace(/\n\n\n+/g, '\n\n') };
}
