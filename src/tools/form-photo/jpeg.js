// Pure JPEG helpers. Bytes are Uint8Array.
export const mmToPx = (mm, dpi) => Math.round((mm / 25.4) * dpi);
export function setDpi(b, dpi) {
  if (b[0] !== 0xff || b[1] !== 0xd8) throw new RangeError('Not a JPEG');
  if (b[2] !== 0xff || b[3] !== 0xe0 || String.fromCharCode(...b.slice(6, 10)) !== 'JFIF') return b;
  const o = b.slice(); o[13] = 1; o[14] = dpi >> 8; o[15] = dpi & 255; o[16] = dpi >> 8; o[17] = dpi & 255; return o;
}
// Adds JPEG comment blocks so a small file reaches a form's minimum size. The picture is unchanged.
export function padTo(b, min) {
  let need = min - b.length; if (need <= 0) return b;
  const parts = [b.slice(0, 2)]; if (need < 4) need = 4;
  while (need > 0) { let n = Math.min(need, 65537); if (need - n > 0 && need - n < 4) n -= 4; const c = new Uint8Array(n); c.set([0xff, 0xfe, (n - 2) >> 8, (n - 2) & 255]); parts.push(c); need -= n; }
  parts.push(b.slice(2)); const o = new Uint8Array(parts.reduce((s, p) => s + p.length, 0)); let i = 0; for (const p of parts) { o.set(p, i); i += p.length; } return o;
}
// Best quality whose size fits. encode(q) resolves to Uint8Array.
export async function fit(encode, max) {
  const top = await encode(0.98); if (top.length <= max) return { bytes: top, q: 0.98 };
  let lo = 0.1, hi = 0.98, best = await encode(lo); if (best.length > max) return null;
  let q = lo; for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2, b = await encode(m); if (b.length <= max) { best = b; q = m; lo = m; } else hi = m; }
  return { bytes: best, q };
}
export function checkSpec({ w, h, min, max }) {
  for (const v of [w, h]) if (!Number.isInteger(v) || v < 20 || v > 4000) throw new RangeError('Width and height must be whole numbers from 20 to 4000');
  if (!(max >= 2 && max <= 5000)) throw new RangeError('Largest size must be from 2 to 5000 KB');
  if (!(min >= 0 && min < max)) throw new RangeError('Smallest size must be below the largest size');
}
