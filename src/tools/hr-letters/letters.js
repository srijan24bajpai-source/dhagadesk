export const KINDS = { offer: ['Offer letter', 'नियुक्ति प्रस्ताव पत्र'], experience: ['Experience letter', 'अनुभव प्रमाण पत्र'], relieving: ['Relieving letter', 'कार्यमुक्ति पत्र'] };
const M = [['January', 'जनवरी'], ['February', 'फ़रवरी'], ['March', 'मार्च'], ['April', 'अप्रैल'], ['May', 'मई'], ['June', 'जून'], ['July', 'जुलाई'], ['August', 'अगस्त'], ['September', 'सितंबर'], ['October', 'अक्टूबर'], ['November', 'नवंबर'], ['December', 'दिसंबर']];
const c = (v, n) => String(v ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
function day(s, what, req = true) {
  if (!s && !req) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')), d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (!d || d.toISOString().slice(0, 10) !== s || +m[1] < 1990 || +m[1] > 2100) throw new RangeError(`Enter ${what}`);
  return d;
}
const fmt = (d, i) => `${d.getUTCDate()} ${M[d.getUTCMonth()][i]} ${d.getUTCFullYear()}`;
// Whole rupees only, Indian digit grouping.
export const inr = (n) => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
function span(a, b, i) {
  const e = new Date(b.getTime() + 864e5); // end is counted as a worked day
  let t = (e.getUTCFullYear() - a.getUTCFullYear()) * 12 + e.getUTCMonth() - a.getUTCMonth();
  if (e.getUTCDate() < a.getUTCDate()) t--;
  const y = Math.floor(t / 12), m = t % 12, p = [];
  if (y) p.push(i ? `${y} वर्ष` : `${y} year${y > 1 ? 's' : ''}`);
  if (m) p.push(i ? `${m} माह` : `${m} month${m > 1 ? 's' : ''}`);
  return p.join(' ');
}
export function letter(v) {
  const kind = v.kind, i = v.lang === 'hi' ? 1 : 0;
  if (!Object.hasOwn(KINDS, kind)) throw new RangeError('Choose a letter');
  const company = c(v.company, 100), who = c(v.name, 80), role = c(v.role, 80), signer = c(v.signer, 80), signRole = c(v.signRole, 80), address = c(v.address, 200);
  if (!company) throw new RangeError('Enter the company name');
  if (!who) throw new RangeError('Enter the employee name');
  if (!role) throw new RangeError('Enter the job title');
  const issue = day(v.issue, 'the date of the letter');
  const head = [company, address].filter(Boolean).join('\n');
  const mr = i ? '' : 'Dear ' + who + ',';
  const out = [head, '', (i ? 'दिनांक: ' : 'Date: ') + fmt(issue, i), '', (i ? KINDS[kind][1] : KINDS[kind][0]).toUpperCase(), ''];
  const sign = ['', i ? 'भवदीय,' : 'Yours sincerely,', '', '', [signer, signRole].filter(Boolean).join(', ') || (i ? 'अधिकृत हस्ताक्षरकर्ता' : 'Authorised signatory'), company];
  if (kind === 'offer') {
    const join = day(v.start, 'the joining date'); let pay = '';
    if (c(v.pay, 20)) { const n = Number(String(v.pay).replace(/,/g, '')); if (!Number.isFinite(n) || n <= 0 || n > 99999999) throw new RangeError('Enter the monthly pay as a number, like 25000'); pay = inr(Math.round(n)); }
    const place = c(v.place, 80);
    if (i) out.push(`प्रिय ${who},`, '', `हमें आपको ${company} में "${role}" के पद पर नियुक्ति का प्रस्ताव देते हुए प्रसन्नता है।`, '', `कार्यग्रहण की तिथि: ${fmt(join, 1)}`, ...(place ? [`कार्यस्थल: ${place}`] : []), ...(pay ? [`मासिक वेतन: ${pay} (कुल)`] : []), '', 'अन्य शर्तें, जैसे परिवीक्षा अवधि, छुट्टी और नोटिस अवधि, कंपनी की नीति के अनुसार होंगी।', 'कृपया इस पत्र की प्रति पर हस्ताक्षर करके स्वीकृति दें।');
    else out.push(mr, '', `We are pleased to offer you the position of ${role} at ${company}.`, '', `Date of joining: ${fmt(join, 0)}`, ...(place ? [`Place of work: ${place}`] : []), ...(pay ? [`Monthly pay: ${pay} (gross)`] : []), '', 'Other terms, such as probation, leave and notice period, follow the company policy.', 'Please sign a copy of this letter to accept the offer.');
    out.push(...sign, '', i ? 'स्वीकृति: ____________________   दिनांक: __________' : 'Accepted: ____________________   Date: __________');
    return out.join('\n');
  }
  const a = day(v.start, 'the joining date'), b = day(v.end, 'the last working day');
  if (b < a) throw new RangeError('The last day is before the joining date');
  const len = span(a, b, i);
  if (kind === 'experience') {
    if (i) out.push('जिस किसी से भी संबंधित हो,', '', `यह प्रमाणित किया जाता है कि ${who} ${company} में ${fmt(a, 1)} से ${fmt(b, 1)} तक${len ? ` (लगभग ${len})` : ''} "${role}" के पद पर कार्यरत थे/थीं।`, '', 'इस अवधि में उनका कार्य और आचरण संतोषजनक रहा। हम उनके उज्ज्वल भविष्य की कामना करते हैं।');
    else out.push('To whom it may concern,', '', `This is to certify that ${who} worked with ${company} as ${role} from ${fmt(a, 0)} to ${fmt(b, 0)}${len ? ` (about ${len})` : ''}.`, '', 'During this period the work and conduct were found satisfactory. We wish them the best in the future.');
  } else {
    const resign = day(v.resign, 'the resignation date', false);
    if (i) out.push(`प्रिय ${who},`, '', `आपका ${resign ? fmt(resign, 1) + ' का ' : ''}त्यागपत्र स्वीकार किया गया है। आपको ${fmt(b, 1)} को कार्यालय समय की समाप्ति पर "${role}" के पद से कार्यमुक्त किया जाता है।`, '', `आपने ${fmt(a, 1)} से ${company} में कार्य किया। आपके योगदान के लिए धन्यवाद। आपका शेष भुगतान कंपनी की नीति के अनुसार किया जाएगा।`);
    else out.push(mr, '', `Your resignation${resign ? ' dated ' + fmt(resign, 0) : ''} has been accepted. You are relieved from the position of ${role} at the close of working hours on ${fmt(b, 0)}.`, '', `You worked with ${company} from ${fmt(a, 0)}. Thank you for your contribution. Any dues will be settled as per company policy.`);
  }
  out.push(...sign);
  return out.join('\n');
}
