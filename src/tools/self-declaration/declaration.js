const M = [['January', 'जनवरी'], ['February', 'फ़रवरी'], ['March', 'मार्च'], ['April', 'अप्रैल'], ['May', 'मई'], ['June', 'जून'], ['July', 'जुलाई'], ['August', 'अगस्त'], ['September', 'सितंबर'], ['October', 'अक्टूबर'], ['November', 'नवंबर'], ['December', 'दिसंबर']];
const c = (v, n) => String(v ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
export function day(s, what) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!d || d.toISOString().slice(0, 10) !== s || +m[1] < 2000 || +m[1] > 2100) throw new RangeError(`Enter ${what}`);
  return d;
}
export const fmt = (d, i = 0) => `${d.getUTCDate()} ${M[d.getUTCMonth()][i]} ${d.getUTCFullYear()}`;
export const KINDS = [['address', 'I live at an address'], ['income', 'My yearly income'], ['name', 'Two spellings are the same person'], ['true', 'My documents and details are true'], ['other', 'Something else (type it)']];
export const RELATIONS = [['', 'Not mentioned', 'उल्लेख नहीं', ''], ['S/o', 'Son of', 'पुत्र', 'S/o'], ['D/o', 'Daughter of', 'पुत्री', 'D/o'], ['W/o', 'Wife of', 'पत्नी', 'W/o'], ['H/o', 'Husband of', 'पति', 'H/o']];
// Indian digit grouping, whole rupees: 1234567 -> 12,34,567
export function inr(n) {
  const s = String(n); if (s.length <= 3) return s;
  return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3);
}
export function rupees(x) {
  const t = String(x ?? '').replace(/[,\s₹]/g, '');
  if (!/^\d{1,10}$/.test(t) || +t <= 0) throw new RangeError('Enter the income as a whole number of rupees above zero');
  return +t;
}
// Puts the facts you type into a plain self-declaration. It states no rule or limit: the office that asks for it
// decides the format and whether a stamped affidavit is needed instead.
export function declaration(v) {
  const i = v.lang === 'hi' ? 1 : 0;
  const who = c(v.name, 80), rel = RELATIONS.find((r) => r[0] === (v.relation || '')), parent = c(v.parent, 80), address = c(v.address, 200);
  const place = c(v.place, 60), to = c(v.to, 120), other = c(v.other, 300), alt = c(v.altName, 80);
  if (!who) throw new RangeError('Enter your name');
  if (!rel) throw new RangeError('Choose the relation or leave it as not mentioned');
  if (rel[0] && !parent) throw new RangeError('Enter the name of the person you are related to');
  if (!place) throw new RangeError('Enter the place');
  if (!KINDS.some((k) => k[0] === v.kind)) throw new RangeError('Choose what you are declaring');
  const date = day(v.date, 'the date');
  let line;
  if (v.kind === 'address') {
    if (!address) throw new RangeError('Enter your address');
    line = i ? `मैं ${address} पते पर निवास करता/करती हूँ।` : `I reside at ${address}.`;
  } else if (v.kind === 'income') {
    const n = inr(rupees(v.income));
    line = i ? `मेरी वार्षिक आय ₹${n} है।` : `My total yearly income is Rs. ${n}.`;
  } else if (v.kind === 'name') {
    if (!alt) throw new RangeError('Enter the other spelling of your name');
    line = i ? `"${who}" और "${alt}" दोनों नाम मेरे ही हैं और एक ही व्यक्ति के हैं।` : `"${who}" and "${alt}" are both my name and refer to one and the same person.`;
  } else if (v.kind === 'true') {
    line = i ? 'मेरे द्वारा दिए गए सभी दस्तावेज़ और विवरण सत्य और सही हैं।' : 'All the documents and details given by me are true and correct.';
  } else {
    if (!other) throw new RangeError('Type what you are declaring');
    line = other;
  }
  const rl = rel[0] ? (i ? `${rel[2]} ${parent}` : `${rel[1].toLowerCase()} ${parent}`) : '';
  const forWhom = to ? (i ? ` यह घोषणा ${to} के लिए है।` : ` This declaration is for ${to}.`) : '';
  const out = i ? ['स्वघोषणा पत्र', '', `मैं, ${who}${rl ? `, ${rl}` : ''}, घोषणा करता/करती हूँ कि:`, '', `1. ${line}`, '',
    `2. ऊपर दी गई जानकारी मेरी जानकारी और विश्वास के अनुसार सत्य है और मैंने कोई तथ्य छिपाया नहीं है।${forWhom}`, '', `स्थान: ${place}`, `दिनांक: ${fmt(date, 1)}`, '', '', `हस्ताक्षर: ${who}`]
    : ['SELF DECLARATION', '', `I, ${who}${rl ? `, ${rl}` : ''}, do hereby declare that:`, '', `1. ${line}`, '',
      `2. The information given above is true to the best of my knowledge and belief, and I have not hidden any fact.${forWhom}`, '', `Place: ${place}`, `Date: ${fmt(date, 0)}`, '', '', `Signature: ${who}`];
  return { text: out.join('\n') };
}
