// Rows are [section, english label, hindi label]. People can rename, remove or add any row.
export const SECTIONS = { personal: ['Personal details', 'व्यक्तिगत जानकारी'], family: ['Family', 'परिवार'], contact: ['Contact', 'संपर्क'] };
export const DEFAULTS = [['personal', 'Name', 'नाम'], ['personal', 'Date of birth', 'जन्म तिथि'], ['personal', 'Time and place of birth', 'जन्म समय और स्थान'], ['personal', 'Height', 'कद'], ['personal', 'Education', 'शिक्षा'], ['personal', 'Work', 'कार्य'], ['family', 'Father', 'पिता'], ['family', 'Mother', 'माता'], ['family', 'Brothers and sisters', 'भाई-बहन'], ['family', 'Home town', 'मूल स्थान'], ['contact', 'Phone', 'फ़ोन'], ['contact', 'Address', 'पता']];
export const TITLE = ['Biodata', 'बायोडाटा'];
export const startRows = (lang) => DEFAULTS.map(([section, en, hi]) => ({ section, label: lang === 'hi' ? hi : en, value: '' }));
// Switching language renames only labels the person has not changed.
export function relabel(rows, lang) {
  return rows.map((r) => { const d = DEFAULTS.find((x) => x[0] === r.section && (x[1] === r.label || x[2] === r.label)); return d ? { ...r, label: lang === 'hi' ? d[2] : d[1] } : r; });
}
export function sheet(rows, lang) {
  if (!Array.isArray(rows) || rows.length > 60) throw new RangeError('Use up to 60 details');
  const c = (v, n) => String(v ?? '').trim().slice(0, n), i = lang === 'hi' ? 1 : 0;
  const out = Object.entries(SECTIONS).map(([k, t]) => ({ title: t[i], rows: rows.filter((r) => r.section === k && c(r.label, 60) && c(r.value, 300)).map((r) => [c(r.label, 60), c(r.value, 300)]) })).filter((s) => s.rows.length);
  if (!out.length) throw new RangeError('Fill in at least one detail');
  return { title: TITLE[i], sections: out };
}
