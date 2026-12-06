// CGPA = sum(SGPA x credits) / sum(credits). With no credits typed, every semester counts the same.
// Percentage uses a multiplier the user types from their own university's rule. No rule is built in.
const num = (v, what) => {
  const s = String(v ?? '').trim();
  if (!/^\d{1,4}(\.\d{1,4})?$/.test(s)) throw new RangeError(`Enter ${what} as a plain number`);
  return Number(s);
};
export const scaleOf = (v) => { const s = num(v === '' || v == null ? '10' : v, 'the grade scale'); if (s <= 0 || s > 100) throw new RangeError('The grade scale must be above 0 and at most 100'); return s; };
export function read(rows, scale) {
  const sc = scaleOf(scale), used = (rows || []).filter((r) => String(r.sgpa ?? '').trim() !== '' || String(r.credits ?? '').trim() !== '');
  if (!used.length) throw new RangeError('Enter the SGPA of at least one semester');
  if (used.length > 20) throw new RangeError('Use at most 20 semesters');
  const has = used.map((r) => String(r.credits ?? '').trim() !== ''), withCredits = has.some(Boolean);
  if (withCredits && !has.every(Boolean)) throw new RangeError('Enter credits for every semester, or leave all credits empty');
  const list = used.map((r, i) => {
    const n = i + 1, g = num(r.sgpa, `the SGPA for semester ${n}`);
    if (g > sc) throw new RangeError(`SGPA for semester ${n} is above the scale of ${sc}`);
    const c = withCredits ? num(r.credits, `the credits for semester ${n}`) : 1;
    if (c <= 0 || c > 200) throw new RangeError(`Credits for semester ${n} must be above 0 and at most 200`);
    return { g, c };
  });
  return { sc, list, withCredits, credits: list.reduce((a, x) => a + x.c, 0), points: list.reduce((a, x) => a + x.g * x.c, 0) };
}
const two = (x) => (Math.round((x + Number.EPSILON) * 100) / 100).toFixed(2);
export function cgpa(rows, scale = '10') {
  const r = read(rows, scale), v = r.points / r.credits;
  return { cgpa: two(v), raw: v, semesters: r.list.length, credits: r.withCredits ? Number(r.credits.toFixed(4)) : null, scale: r.sc };
}
export function toPercent(value, multiplier) {
  const m = num(multiplier, 'the multiplier'), p = Number(value) * m;
  if (m <= 0 || m > 100) throw new RangeError('The multiplier must be above 0 and at most 100');
  if (p > 100) throw new RangeError('That gives more than 100 percent. Check the multiplier');
  return two(p);
}
// SGPA needed in the next semester to reach a target CGPA.
export function needed(rows, scale, nextCredits, target) {
  const r = read(rows, scale);
  if (!r.withCredits) throw new RangeError('Enter credits for every semester to plan the next one');
  const n = num(nextCredits, 'the credits of the next semester'), t = num(target, 'the CGPA you want');
  if (n <= 0 || n > 200) throw new RangeError('Next semester credits must be above 0 and at most 200');
  if (t > r.sc) throw new RangeError(`The target is above the scale of ${r.sc}`);
  const need = (t * (r.credits + n) - r.points) / n;
  if (need > r.sc + 1e-9) return { possible: false, need: two(need), scale: r.sc };
  return { possible: true, need: two(Math.max(0, Math.ceil(need * 100 - 1e-9) / 100)), scale: r.sc };
}
