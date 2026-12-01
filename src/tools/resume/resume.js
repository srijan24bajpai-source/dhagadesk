const c = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
export const MAX_ITEMS = 12;
export function build({ name, role, phone, email, city, link, summary, skills, jobs = [], schools = [] }) {
  const n = c(name, 80); if (!n) throw new RangeError('Enter your name');
  const em = c(email, 120); if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) throw new RangeError('Check the email address');
  const ph = c(phone, 20); if (ph && !/^\+?[0-9][0-9 \-]{6,17}$/.test(ph)) throw new RangeError('Check the phone number');
  if (!Array.isArray(jobs) || !Array.isArray(schools) || jobs.length > MAX_ITEMS || schools.length > MAX_ITEMS) throw new RangeError(`Use up to ${MAX_ITEMS} jobs and ${MAX_ITEMS} schools`);
  const contact = [ph, em, c(city, 60), c(link, 120)].filter(Boolean);
  const skillList = [...new Set(String(skills ?? '').split(/[,\n;]/).map((s) => c(s, 40)).filter(Boolean))].slice(0, 40);
  const work = jobs.map((j) => ({ title: c(j?.title, 80), org: c(j?.org, 80), dates: c(j?.dates, 40), points: String(j?.points ?? '').split('\n').map((p) => c(p.replace(/^[\s\-*•·]+/, ''), 240)).filter(Boolean).slice(0, 8) })).filter((j) => j.title || j.org || j.points.length);
  const study = schools.map((s) => ({ degree: c(s?.degree, 100), school: c(s?.school, 100), dates: c(s?.dates, 40), grade: c(s?.grade, 40) })).filter((s) => s.degree || s.school);
  const r = { name: n, role: c(role, 80), contact, summary: c(summary, 500), skills: skillList, work, study };
  r.tips = tips(r); return r;
}
// Plain, checkable advice. No claim about any particular employer's software.
export function tips(r) {
  const t = [];
  if (!r.contact.length) t.push('Add a phone number or email so a recruiter can reach you.');
  if (!r.summary) t.push('Add a 2 line summary of what you do and want.');
  if (r.summary.length > 350) t.push('Shorten the summary to 2 or 3 lines.');
  if (r.skills.length < 5) t.push('List at least 5 skills that match the job advert.');
  if (!r.work.length) t.push('Freshers: add projects, internships or part-time work under Experience.');
  if (!r.study.length) t.push('Add your education.');
  const pts = r.work.flatMap((j) => j.points);
  if (pts.length && !pts.some((p) => /\d/.test(p))) t.push('Add a number to at least one point, such as team size, sales or marks.');
  if (r.work.some((j) => j.points.length > 6)) t.push('Keep each job to 3 to 5 points.');
  return t;
}
export function plainText(r) {
  const out = [r.name, r.role, r.contact.join(' | ')].filter(Boolean);
  if (r.summary) out.push('', 'SUMMARY', r.summary);
  if (r.skills.length) out.push('', 'SKILLS', r.skills.join(', '));
  if (r.work.length) { out.push('', 'EXPERIENCE'); for (const j of r.work) out.push([j.title, j.org].filter(Boolean).join(', ') + (j.dates ? ` (${j.dates})` : ''), ...j.points.map((p) => '- ' + p)); }
  if (r.study.length) { out.push('', 'EDUCATION'); for (const s of r.study) out.push([s.degree, s.school].filter(Boolean).join(', ') + (s.dates ? ` (${s.dates})` : '') + (s.grade ? `, ${s.grade}` : '')); }
  return out.join('\n');
}
