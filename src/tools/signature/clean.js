// Works on RGBA pixel arrays. Finds paper brightness, turns paper white and keeps the ink.
export function clean(d, strength = 50) {
  if (!(d instanceof Uint8ClampedArray) || d.length % 4) throw new RangeError('Bad picture'); const s = Number(strength); if (!(s >= 0 && s <= 100)) throw new RangeError('Cleaning must be from 0 to 100');
  const h = new Uint32Array(256), n = d.length / 4; for (let i = 0; i < d.length; i += 4) h[(d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000 | 0]++;
  let left = n * 0.35, paper = 255; while (paper > 0 && (left -= h[paper]) > 0) paper--;
  const cut = Math.max(20, paper * (0.95 - s * 0.0055)), soft = Math.max(8, paper * 0.12), o = new Uint8ClampedArray(d.length);
  for (let i = 0; i < d.length; i += 4) { const l = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000, k = Math.min(1, Math.max(0, (cut - l) / soft)); for (let j = 0; j < 3; j++) o[i + j] = 255 - (255 - d[i + j] * 0.85) * k; o[i + 3] = 255; }
  return o;
}
// Box around the ink, with a margin. Returns null when the picture is blank.
export function inkBox(d, w, h, margin = 0.06) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1; const cols = new Uint32Array(w), rows = new Uint32Array(h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4] + d[(y * w + x) * 4 + 1] + d[(y * w + x) * 4 + 2] < 510) { cols[x]++; rows[y]++; }
  for (let x = 0; x < w; x++) if (cols[x] > 1) { x0 = Math.min(x0, x); x1 = x; } for (let y = 0; y < h; y++) if (rows[y] > 1) { y0 = Math.min(y0, y); y1 = y; }
  if (x1 < x0 || y1 < y0) return null; const m = Math.round(Math.max(x1 - x0, y1 - y0) * margin) + 2; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w - 1, x1 + m); y1 = Math.min(h - 1, y1 + m); return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
