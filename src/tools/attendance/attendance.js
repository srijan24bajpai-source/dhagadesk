// Attendance maths on whole numbers only. The required percentage is typed by the user from their own rules.
const whole = (v, name, lo, hi) => {
  if (v === '' || v === undefined || v === null) throw new RangeError(`Enter ${name}`);
  const n = Number(v);
  if (!Number.isInteger(n) || n < lo || n > hi) throw new RangeError(`${name} must be a whole number from ${lo} to ${hi}`);
  return n;
};
export function attendance({ attended, held, required, left }) {
  const a = whole(attended, 'classes attended', 0, 100000), t = whole(held, 'classes held so far', 1, 100000), r = whole(required, 'the required percentage', 1, 100);
  if (a > t) throw new RangeError('Classes attended cannot be more than classes held');
  const out = { attended: a, held: t, required: r, percent: Math.floor((a * 1000) / t) / 10, meets: a * 100 >= r * t };
  if (out.meets) { out.canMiss = Math.floor((a * 100 - r * t) / r); out.mustAttend = 0; }
  else if (r === 100) { out.canMiss = 0; out.mustAttend = null; }
  else { out.canMiss = 0; out.mustAttend = Math.ceil((r * t - 100 * a) / (100 - r)); }
  if (left !== '' && left !== undefined && left !== null) {
    const n = whole(left, 'classes still to come', 0, 100000), need = Math.max(0, Math.ceil((r * (t + n)) / 100) - a);
    out.plan = need > n ? { possible: false, left: n } : { possible: true, left: n, mustAttend: need, canMiss: n - need };
  }
  return out;
}
