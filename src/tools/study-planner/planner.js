// Study planner: pure logic. Splits each day's study hours across subjects before their exams.
// No exam rules are built in: the subjects, dates and levels are typed by the user.
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LEVELS = { easy: 1, e: 1, 1: 1, medium: 2, m: 2, 2: 2, hard: 3, h: 3, 3: 3 };
export const LIMITS = { subjects: 12, days: 120, maxHours: 12 };
const DAY = 86400000;

export function parseDate(s) {
  const t = String(s ?? '').trim();
  let y, m, d, x;
  if ((x = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t))) [y, m, d] = [x[1], x[2], x[3]];
  else if ((x = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t))) [d, m, y] = [x[1], x[2], x[3]];
  else return null;
  [y, m, d] = [Number(y), Number(m), Number(d)];
  const ms = Date.UTC(y, m - 1, d), c = new Date(ms);
  return c.getUTCFullYear() === y && c.getUTCMonth() === m - 1 && c.getUTCDate() === d && y >= 2000 && y <= 2100 ? ms : null;
}
export const label = (ms) => { const c = new Date(ms); return `${DAYS[c.getUTCDay()]} ${c.getUTCDate()} ${MONTHS[c.getUTCMonth()]} ${c.getUTCFullYear()}`; };

// One subject per line: "Maths, 20/02/2027, hard" (the level is optional).
export function parseSubjects(text) {
  const out = [];
  for (const [i, raw] of String(text ?? '').split(/\r?\n/).entries()) {
    const line = raw.trim(); if (!line) continue;
    const parts = line.split(/[,|;\t]/).map((p) => p.trim());
    let level = 2;
    if (parts.length > 2 && parts[parts.length - 1].toLowerCase() in LEVELS) level = LEVELS[parts.pop().toLowerCase()];
    if (parts.length < 2) throw new RangeError(`Line ${i + 1}: write the subject, then the exam date, like Maths, 20/02/2027.`);
    const date = parseDate(parts.pop());
    if (date === null) throw new RangeError(`Line ${i + 1}: the exam date is not a real date. Use 20/02/2027 or 2027-02-20.`);
    const name = parts.join(', ').replace(/\s+/g, ' ').trim();
    if (!name) throw new RangeError(`Line ${i + 1}: the subject name is missing.`);
    if (name.length > 40) throw new RangeError(`Line ${i + 1}: keep the subject name under 40 letters.`);
    out.push({ name, date, level });
  }
  if (!out.length) throw new RangeError('Add at least one subject with its exam date.');
  if (out.length > LIMITS.subjects) throw new RangeError(`Use at most ${LIMITS.subjects} subjects.`);
  return out;
}

export function plan({ subjects, start, hours, rest = -1 }) {
  const list = typeof subjects === 'string' ? parseSubjects(subjects) : subjects;
  const s = typeof start === 'number' ? start : parseDate(start);
  if (s === null || s === undefined) throw new RangeError('Choose the date you start studying.');
  const h = Number(hours);
  if (!Number.isInteger(h) || h < 1 || h > LIMITS.maxHours) throw new RangeError(`Study hours a day must be a whole number from 1 to ${LIMITS.maxHours}.`);
  const r = rest === '' || rest === null || rest === undefined ? -1 : Number(rest);
  if (!Number.isInteger(r) || r < -1 || r > 6) throw new RangeError('Choose a rest day or none.');
  const last = Math.max(...list.map((x) => x.date));
  if (list.every((x) => x.date <= s)) throw new RangeError('Every exam date is on or before your start date. Move the start earlier or fix the dates.');
  const span = Math.round((last - s) / DAY) + 1;
  if (span > LIMITS.days) throw new RangeError(`The plan can cover at most ${LIMITS.days} days. Start later or shorten the range.`);
  const total = Object.fromEntries(list.map((x) => [x.name + x.date, 0]));
  const days = [];
  for (let t = s; t <= last; t += DAY) {
    const exams = list.filter((x) => x.date === t).map((x) => x.name);
    const isRest = r >= 0 && new Date(t).getUTCDay() === r && !exams.length;
    const open = list.filter((x) => x.date > t);
    const today = new Map();
    if (!isRest) {
      for (let b = 0; b < h && open.length; b++) {
        let best = null, bs = -1;
        for (const x of open) {
          const left = Math.round((x.date - t) / DAY), k = x.name + x.date;
          const score = (x.level / ((today.get(k) || 0) + 1)) * (1 + 3 / left) / (1 + total[k] / 40);
          if (score > bs + 1e-12 || (Math.abs(score - bs) <= 1e-12 && x.date < best.date)) { best = x; bs = score; }
        }
        today.set(best.name + best.date, (today.get(best.name + best.date) || 0) + 1);
      }
    }
    const blocks = open.filter((x) => today.has(x.name + x.date)).map((x) => ({ subject: x.name, hours: today.get(x.name + x.date), revise: x.date - t === DAY }));
    for (const x of open) total[x.name + x.date] += today.get(x.name + x.date) || 0;
    days.push({ date: t, label: label(t), exams, rest: isRest, blocks });
  }
  const totals = list.map((x) => ({ subject: x.name, hours: total[x.name + x.date], exam: label(x.date), level: x.level }));
  return { days, totals, hoursPerDay: h };
}
