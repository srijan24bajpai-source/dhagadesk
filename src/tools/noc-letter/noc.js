const M = [['January', 'जनवरी'], ['February', 'फ़रवरी'], ['March', 'मार्च'], ['April', 'अप्रैल'], ['May', 'मई'], ['June', 'जून'], ['July', 'जुलाई'], ['August', 'अगस्त'], ['September', 'सितंबर'], ['October', 'अक्टूबर'], ['November', 'नवंबर'], ['December', 'दिसंबर']];
const c = (v, n) => String(v ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
export function day(s, what) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!d || d.toISOString().slice(0, 10) !== s || +m[1] < 2000 || +m[1] > 2100) throw new RangeError(`Enter ${what}`);
  return d;
}
export const fmt = (d, i = 0) => `${d.getUTCDate()} ${M[d.getUTCMonth()][i]} ${d.getUTCFullYear()}`;
export const PURPOSES = [['study', 'higher studies', 'उच्च शिक्षा'], ['visa', 'a visa application', 'वीज़ा आवेदन'], ['travel', 'travel abroad', 'विदेश यात्रा'], ['exam', 'appearing in a competitive exam or interview', 'प्रतियोगी परीक्षा या साक्षात्कार में बैठने'], ['other', '', '']];
// Builds a request letter to an employer and the NOC text the employer may adapt on its letterhead.
// It states no rule: the employer decides whether to issue it, and the receiving office decides what it accepts.
export function noc(v) {
  const i = v.lang === 'hi' ? 1 : 0;
  const who = c(v.name, 80), desig = c(v.desig, 80), company = c(v.company, 120), empId = c(v.empId, 40), place = c(v.place, 60), other = c(v.other, 120);
  const to = c(v.to, 120), dept = c(v.dept, 80), head = c(v.head, 80) || (i ? 'मानव संसाधन प्रबंधक' : 'The HR Manager');
  if (!who) throw new RangeError('Enter your name');
  if (!desig) throw new RangeError('Enter your designation');
  if (!company) throw new RangeError('Enter the company name');
  const p = PURPOSES.find((x) => x[0] === v.purpose);
  if (!p) throw new RangeError('Choose what the NOC is for');
  const purpose = p[0] === 'other' ? other : p[1 + i];
  if (!purpose) throw new RangeError('Type what the NOC is for');
  const date = day(v.date, 'the date of the letter');
  let from = null, till = null;
  if (v.from || v.till) {
    from = day(v.from, 'the start date'); till = day(v.till, 'the end date');
    if (till < from) throw new RangeError('The end date is before the start date');
  }
  const bits = [empId && (i ? `कर्मचारी क्रमांक ${empId}` : `employee ID ${empId}`), dept && (i ? `विभाग: ${dept}` : `department: ${dept}`)].filter(Boolean);
  const extra = bits.length ? ` (${bits.join(', ')})` : '';
  const dur = from ? (i ? `, ${fmt(from, 1)} से ${fmt(till, 1)} तक` : `, from ${fmt(from, 0)} to ${fmt(till, 0)}`) : '';
  const dest = to ? (i ? ` (${to})` : ` (${to})`) : '';
  const letter = i ? [`दिनांक: ${fmt(date, 1)}`, '', 'सेवा में,', head, company, place, '', 'विषय: अनापत्ति प्रमाण पत्र (NOC) जारी करने हेतु निवेदन', '', 'महोदय/महोदया,', '',
    `मैं, ${who}${extra}, आपकी कंपनी में ${desig} के पद पर कार्यरत हूँ। मुझे ${purpose}${dest}${dur} के लिए अनापत्ति प्रमाण पत्र की आवश्यकता है।`, '', 'कृपया यह प्रमाण पत्र जारी करने की कृपा करें। मैं कंपनी की नीति के अनुसार आवश्यक औपचारिकताएँ पूरी कर दूँगा/दूँगी।', '', 'धन्यवाद।', '', 'भवदीय,', '', '', who, desig]
    : [`Date: ${fmt(date, 0)}`, '', 'To,', head, company, place, '', 'Subject: Request for a No Objection Certificate (NOC)', '', 'Respected Sir or Madam,', '',
      `I, ${who}${extra}, work as ${desig} at your company. I need a No Objection Certificate for ${purpose}${dest}${dur}.`, '', 'I request you to kindly issue the certificate. I will complete any formality the company policy requires.', '', 'Thank you.', '', 'Yours sincerely,', '', '', who, desig];
  const cert = i ? ['अनापत्ति प्रमाण पत्र', '', `प्रमाणित किया जाता है कि ${who}${extra} ${company} में ${desig} के पद पर कार्यरत हैं।`, `कंपनी को ${purpose}${dest}${dur} के लिए इनके आवेदन पर कोई आपत्ति नहीं है।`, '', `दिनांक: ${fmt(date, 1)}`, '', 'हस्ताक्षर और मुहर', head, company]
    : ['NO OBJECTION CERTIFICATE', '', `This is to certify that ${who}${extra} is employed with ${company} as ${desig}.`, `The company has no objection to this employee's application for ${purpose}${dest}${dur}.`, '', `Date: ${fmt(date, 0)}`, '', 'Signature and seal', head, company];
  return { letter: letter.join('\n'), certificate: cert.join('\n') };
}
