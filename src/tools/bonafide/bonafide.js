const M = [['January', 'जनवरी'], ['February', 'फ़रवरी'], ['March', 'मार्च'], ['April', 'अप्रैल'], ['May', 'मई'], ['June', 'जून'], ['July', 'जुलाई'], ['August', 'अगस्त'], ['September', 'सितंबर'], ['October', 'अक्टूबर'], ['November', 'नवंबर'], ['December', 'दिसंबर']];
const c = (v, n) => String(v ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
export function day(s, what) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!d || d.toISOString().slice(0, 10) !== s || +m[1] < 2000 || +m[1] > 2100) throw new RangeError(`Enter ${what}`);
  return d;
}
export const fmt = (d, i = 0) => `${d.getUTCDate()} ${M[d.getUTCMonth()][i]} ${d.getUTCFullYear()}`;
export const PURPOSES = [['scholarship', 'a scholarship application', 'छात्रवृत्ति के आवेदन'], ['passport', 'a passport application', 'पासपोर्ट के आवेदन'], ['bank', 'opening a bank account', 'बैंक खाता खोलने'], ['loan', 'an education loan application', 'शिक्षा ऋण के आवेदन'], ['internship', 'an internship application', 'इंटर्नशिप के आवेदन'], ['transport', 'a travel concession', 'यात्रा रियायत'], ['other', '', '']];
// Builds a request letter to the head of an institution and a short certificate text the institution may adapt.
// It states no rule: the institution decides its own format and whether to issue.
export function bonafide(v) {
  const i = v.lang === 'hi' ? 1 : 0;
  const who = c(v.name, 80), course = c(v.course, 100), school = c(v.school, 120), roll = c(v.roll, 40), father = c(v.father, 80), year = c(v.year, 40), head = c(v.head, 80) || (i ? 'प्राचार्य / प्रधानाचार्य' : 'The Principal');
  const other = c(v.other, 120), place = c(v.place, 60);
  if (!who) throw new RangeError('Enter your name');
  if (!course) throw new RangeError('Enter your class or course');
  if (!school) throw new RangeError('Enter the school or college name');
  const p = PURPOSES.find((x) => x[0] === v.purpose);
  if (!p) throw new RangeError('Choose what the certificate is for');
  const purpose = p[0] === 'other' ? other : p[1 + i];
  if (!purpose) throw new RangeError('Type what the certificate is for');
  const date = day(v.date, 'the date of the letter');
  const bits = [roll && (i ? `रोल/नामांकन संख्या ${roll}` : `roll or enrolment no. ${roll}`), father && (i ? `पिता/अभिभावक: ${father}` : `son/daughter of ${father}`)].filter(Boolean);
  const extra = bits.length ? ` (${bits.join(', ')})` : '', yr = year ? (i ? `, सत्र ${year}` : `, session ${year}`) : '';
  const letter = i ? [`दिनांक: ${fmt(date, 1)}`, '', 'सेवा में,', head, school, place, '', 'विषय: बोनाफाइड प्रमाण पत्र जारी करने हेतु निवेदन', '', 'महोदय/महोदया,', '',
    `मैं, ${who}${extra}, आपके संस्थान में ${course}${yr} का नियमित विद्यार्थी/विद्यार्थिनी हूँ। मुझे ${purpose} के लिए बोनाफाइड प्रमाण पत्र की आवश्यकता है।`, '', 'कृपया मुझे यह प्रमाण पत्र जारी करने की कृपा करें। मैं संस्थान के नियमों के अनुसार आवश्यक शुल्क या औपचारिकताएँ पूरी कर दूँगा/दूँगी।', '', 'धन्यवाद।', '', 'भवदीय,', '', '', who, course]
    : [`Date: ${fmt(date, 0)}`, '', 'To,', head, school, place, '', 'Subject: Request for a bonafide certificate', '', 'Respected Sir or Madam,', '',
      `I, ${who}${extra}, am a regular student of ${course}${yr} at your institution. I need a bonafide certificate for ${purpose}.`, '', 'I request you to kindly issue the certificate. I will complete any fee or formality your institution requires.', '', 'Thank you.', '', 'Yours sincerely,', '', '', who, course];
  const cert = i ? ['बोनाफाइड प्रमाण पत्र', '', `प्रमाणित किया जाता है कि ${who}${extra} इस संस्थान (${school}) में ${course}${yr} के नियमित विद्यार्थी/विद्यार्थिनी हैं।`, `यह प्रमाण पत्र ${purpose} के लिए जारी किया जाता है।`, '', `दिनांक: ${fmt(date, 1)}`, '', 'हस्ताक्षर और मुहर', head]
    : ['BONAFIDE CERTIFICATE', '', `This is to certify that ${who}${extra} is a regular student of ${course}${yr} at ${school}.`, `This certificate is issued for ${purpose}.`, '', `Date: ${fmt(date, 0)}`, '', 'Signature and seal', head];
  return { letter: letter.join('\n'), certificate: cert.join('\n') };
}
