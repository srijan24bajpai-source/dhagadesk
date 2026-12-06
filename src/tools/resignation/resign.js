const M = [['January', 'जनवरी'], ['February', 'फ़रवरी'], ['March', 'मार्च'], ['April', 'अप्रैल'], ['May', 'मई'], ['June', 'जून'], ['July', 'जुलाई'], ['August', 'अगस्त'], ['September', 'सितंबर'], ['October', 'अक्टूबर'], ['November', 'नवंबर'], ['December', 'दिसंबर']];
const c = (v, n) => String(v ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
export function day(s, what) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!d || d.toISOString().slice(0, 10) !== s || +m[1] < 2000 || +m[1] > 2100) throw new RangeError(`Enter ${what}`);
  return d;
}
export const fmt = (d, i = 0) => `${d.getUTCDate()} ${M[d.getUTCMonth()][i]} ${d.getUTCFullYear()}`;
export const iso = (d) => d.toISOString().slice(0, 10);
// Last working day: the day after the resignation date is day 1, so the date is resignation date + notice days.
// Calendar days. Your contract may count differently; the page lets you type the last day yourself.
export function lastDay(submit, noticeDays) {
  const n = Number(noticeDays);
  if (String(noticeDays).trim() === '' || !Number.isInteger(n) || n < 0 || n > 365) throw new RangeError('Enter the notice period in days, from 0 to 365');
  return new Date(day(submit, 'the date you give notice').getTime() + n * 864e5);
}
const W = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], WH = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
export const weekday = (d, i = 0) => (i ? WH : W)[d.getUTCDay()];
export function resignation(v) {
  const i = v.lang === 'hi' ? 1 : 0;
  const who = c(v.name, 80), role = c(v.role, 80), company = c(v.company, 100), boss = c(v.boss, 80), bossRole = c(v.bossRole, 80), reason = c(v.reason, 200);
  if (!who) throw new RangeError('Enter your name');
  if (!role) throw new RangeError('Enter your job title');
  if (!company) throw new RangeError('Enter the company name');
  const submit = day(v.submit, 'the date you give notice');
  const last = c(v.last, 10) ? day(v.last, 'the last working day') : lastDay(v.submit, v.notice);
  if (last < submit) throw new RangeError('The last working day is before the date you give notice');
  const days = Math.round((last - submit) / 864e5);
  const handover = v.handover !== false && v.handover !== 'false' && v.handover !== '';
  const to = boss ? (bossRole ? `${boss}\n${bossRole}` : boss) : (i ? 'प्रबंधक / मानव संसाधन विभाग' : 'The Manager / Human Resources');
  const out = [(i ? 'दिनांक: ' : 'Date: ') + fmt(submit, i), '', i ? 'सेवा में,' : 'To,', to, company, '', (i ? 'विषय: त्यागपत्र, ' : 'Subject: Resignation from the post of ') + (i ? `"${role}" पद से` : role), ''];
  if (i) {
    out.push(boss ? `आदरणीय ${boss},` : 'महोदय/महोदया,', '', `मैं, ${who}, ${company} में "${role}" के पद से अपना त्यागपत्र देता/देती हूँ।${reason ? ' कारण: ' + reason + '।' : ''}`, '', days === 0 ? `मेरा कार्यालय में अंतिम कार्य दिवस ${fmt(last, 1)} (${weekday(last, 1)}) होगा।` : `मेरी नोटिस अवधि ${days} दिन की है और मेरा कार्यालय में अंतिम कार्य दिवस ${fmt(last, 1)} (${weekday(last, 1)}) होगा।`);
    if (handover) out.push('', 'इस अवधि में मैं अपना कार्य सुचारु रूप से सौंपने में पूरा सहयोग करूँगा/करूँगी।');
    out.push('', 'इस अवसर के लिए धन्यवाद। कृपया मेरे त्यागपत्र की प्राप्ति स्वीकार करें और शेष भुगतान तथा कार्यमुक्ति पत्र की प्रक्रिया बताएँ।', '', 'भवदीय,', '', '', who, role);
  } else {
    out.push(boss ? `Dear ${boss},` : 'Dear Sir or Madam,', '', `I, ${who}, am writing to resign from my position as ${role} at ${company}.${reason ? ' Reason: ' + reason + '.' : ''}`, '', days === 0 ? `My last working day will be ${fmt(last, 0)} (${weekday(last, 0)}).` : `As per my notice period of ${days} day${days === 1 ? '' : 's'}, my last working day will be ${fmt(last, 0)} (${weekday(last, 0)}).`);
    if (handover) out.push('', 'During this time I will help hand over my work smoothly.');
    out.push('', 'Thank you for the opportunity. Please acknowledge receipt of this letter and let me know the steps for my final dues and relieving letter.', '', 'Yours sincerely,', '', '', who, role);
  }
  return { text: out.join('\n'), last, days };
}
