// Layout for a photo with a white strip carrying the name and date.
export function layout(w, h, lines, share = 0.16) {
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 60 || h < 60) throw new RangeError('Width and height must be at least 60 pixels'); if (!lines) throw new RangeError('Enter a name or a date');
  const strip = Math.round(h * share * (lines === 1 ? 0.65 : 1)); return { photo: { x: 0, y: 0, w, h: h - strip }, strip: { y: h - strip, h: strip }, line: strip / lines };
}
export function lines({ name, date, upper, format }) {
  const n = String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, 60); let d = ''; if (date) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date); if (!m || new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date) throw new RangeError('Enter a valid date'); d = format === 'dash' ? `${m[3]}-${m[2]}-${m[1]}` : format === 'dot' ? `${m[3]}.${m[2]}.${m[1]}` : `${m[3]}/${m[2]}/${m[1]}`; }
  const out = [upper ? n.toLocaleUpperCase('en-IN') : n, d].filter(Boolean); if (!out.length) throw new RangeError('Enter a name or a date'); return out;
}
export const cover = (iw, ih, w, h, zoom = 1) => { const k = Math.max(w / iw, h / ih) * zoom; return { w: iw * k, h: ih * k }; };
