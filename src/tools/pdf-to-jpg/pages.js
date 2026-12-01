// "1,3-5" to [1,3,4,5]
export function pickPages(text, total, max = 60) {
  const t = String(text ?? '').replace(/\s/g, ''); if (!Number.isInteger(total) || total < 1) throw new RangeError('This PDF has no pages'); const out = new Set();
  if (!t) for (let i = 1; i <= total; i++) out.add(i);
  else for (const p of t.split(',')) { const m = /^(\d{1,4})(?:-(\d{1,4}))?$/.exec(p); if (!m) throw new RangeError('Write pages like 1,3-5'); const a = +m[1], b = +(m[2] ?? m[1]); if (a < 1 || b > total || a > b) throw new RangeError(`Pages must be from 1 to ${total}`); for (let i = a; i <= b; i++) out.add(i); }
  const r = [...out].sort((a, b) => a - b); if (r.length > max) throw new RangeError(`Choose up to ${max} pages`); return r;
}
