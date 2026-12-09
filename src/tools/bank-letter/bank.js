const M = [['January', 'जनवरी'], ['February', 'फ़रवरी'], ['March', 'मार्च'], ['April', 'अप्रैल'], ['May', 'मई'], ['June', 'जून'], ['July', 'जुलाई'], ['August', 'अगस्त'], ['September', 'सितंबर'], ['October', 'अक्टूबर'], ['November', 'नवंबर'], ['December', 'दिसंबर']];
const c = (v, n) => String(v ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
export function day(s, what) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!d || d.toISOString().slice(0, 10) !== s || +m[1] < 2000 || +m[1] > 2100) throw new RangeError(`Enter ${what}`);
  return d;
}
export const fmt = (d, i = 0) => `${d.getUTCDate()} ${M[d.getUTCMonth()][i]} ${d.getUTCFullYear()}`;
// key, English subject, Hindi subject
export const KINDS = [['card', 'Request to block my debit card', 'डेबिट कार्ड ब्लॉक करने हेतु निवेदन'], ['address', 'Request to update my address', 'पता बदलने हेतु निवेदन'],
  ['mobile', 'Request to update my mobile number', 'मोबाइल नंबर बदलने हेतु निवेदन'], ['close', 'Request to close my account', 'खाता बंद करने हेतु निवेदन'],
  ['statement', 'Request for an account statement', 'खाता विवरण (स्टेटमेंट) हेतु निवेदन'], ['cheque', 'Request for a new cheque book', 'नई चेक बुक हेतु निवेदन']];
// Builds a plain request letter to a bank branch manager. It states no bank rule, fee or time limit.
// The account number is typed on this device and never leaves it; a card is identified by its last 4 digits only.
export function bank(v) {
  const i = v.lang === 'hi' ? 1 : 0;
  const k = KINDS.find((x) => x[0] === v.kind);
  if (!k) throw new RangeError('Choose what the letter is for');
  const name = c(v.name, 80), bankName = c(v.bank, 80), branch = c(v.branch, 80), place = c(v.place, 60);
  if (!name) throw new RangeError('Enter your name');
  if (!bankName) throw new RangeError('Enter the bank name');
  if (!branch) throw new RangeError('Enter the branch name');
  const acct = c(v.acct, 24).replace(/[\s-]/g, '');
  if (!/^\d{4,18}$/.test(acct)) throw new RangeError('Enter the account number (4 to 18 digits). You may type only the last 4 digits');
  const date = day(v.date, 'the date of the letter');
  const mob = c(v.mobile, 20).replace(/[\s-]/g, '').replace(/^(\+91|91)(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(mob)) throw new RangeError('Enter a 10 digit mobile number starting with 6 to 9');
  const bits = [];
  const last4 = c(v.card, 8);
  if (k[0] === 'card') {
    if (last4 && !/^\d{4}$/.test(last4)) throw new RangeError('Type only the last 4 digits of the card, or leave it blank');
    bits.push(i ? `मेरे डेबिट कार्ड${last4 ? ` (अंतिम 4 अंक ${last4})` : ''} के खो जाने या दुरुपयोग की आशंका है। कृपया इसे तुरंत ब्लॉक करें।` : `My debit card${last4 ? ` (last 4 digits ${last4})` : ''} is lost or may be misused. Please block it immediately.`);
    if (v.newCard) bits.push(i ? 'कृपया नया कार्ड जारी करें।' : 'Please also issue a replacement card.');
  } else if (k[0] === 'address') {
    const n = c(v.newAddr, 240), o = c(v.oldAddr, 240);
    if (!n) throw new RangeError('Enter your new address');
    bits.push(i ? `कृपया बैंक रिकॉर्ड में मेरा पता ${o ? `"${o}" से बदलकर ` : ''}"${n}" कर दें।` : `Please update my address in the bank's records${o ? ` from "${o}"` : ''} to "${n}".`);
    bits.push(i ? 'नए पते का प्रमाण संलग्न है।' : 'I am attaching proof of the new address.');
  } else if (k[0] === 'mobile') {
    const n = c(v.newMobile, 20).replace(/[\s-]/g, '').replace(/^(\+91|91)(?=\d{10}$)/, '');
    if (!/^[6-9]\d{9}$/.test(n)) throw new RangeError('Enter the new 10 digit mobile number');
    if (n === mob) throw new RangeError('The new number is the same as the current one');
    bits.push(i ? `कृपया मेरा पंजीकृत मोबाइल नंबर ${mob} से बदलकर ${n} कर दें।` : `Please change my registered mobile number from ${mob} to ${n}.`);
  } else if (k[0] === 'close') {
    const r = c(v.reason, 160);
    bits.push(i ? `मैं अपना खाता बंद करना चाहता/चाहती हूँ${r ? `, कारण: ${r}` : ''}। कृपया आवश्यक प्रक्रिया बताएँ और शेष राशि मेरे अन्य बैंक खाते में भेजें।` : `I wish to close my account${r ? `. Reason: ${r}` : ''}. Please tell me the formalities and transfer any balance to my other bank account.`);
  } else if (k[0] === 'statement') {
    const f = day(v.from, 'the statement start date'), t = day(v.till, 'the statement end date');
    if (t < f) throw new RangeError('The end date is before the start date');
    bits.push(i ? `कृपया ${fmt(f, 1)} से ${fmt(t, 1)} तक का खाता विवरण (स्टेटमेंट) उपलब्ध कराएँ।` : `Please provide my account statement from ${fmt(f, 0)} to ${fmt(t, 0)}.`);
  } else bits.push(i ? 'कृपया मुझे नई चेक बुक जारी करें।' : 'Please issue me a new cheque book.');
  const mobLine = i ? `संपर्क मोबाइल: ${mob}` : `Contact mobile: ${mob}`;
  const L = i ? [`दिनांक: ${fmt(date, 1)}`, '', 'सेवा में,', 'शाखा प्रबंधक', `${bankName}, ${branch}`, place, '', `विषय: ${k[2]}`, '', 'महोदय/महोदया,', '', `मेरा आपकी शाखा में खाता संख्या ${acct} है।`, ...bits, '', 'धन्यवाद।', '', 'भवदीय,', '', '', name, mobLine]
    : [`Date: ${fmt(date, 0)}`, '', 'To,', 'The Branch Manager', `${bankName}, ${branch}`, place, '', `Subject: ${k[1]}`, '', 'Respected Sir or Madam,', '', `I hold account number ${acct} at your branch.`, ...bits, '', 'Thank you.', '', 'Yours sincerely,', '', '', name, mobLine];
  return { letter: L.filter((x, j) => !(x === '' && L[j - 1] === '' ) ).join('\n').replace(/\n\n\n+/g, '\n\n') };
}
