// Pure PDF helpers. Bytes are Uint8Array. No network, no DOM.
const A4 = [595, 842];
export function jpegInfo(b) {
  if (!(b instanceof Uint8Array) || b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) throw new RangeError('Not a JPEG');
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m === 0xff) { i++; continue; }
    if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
    const len = (b[i + 2] << 8) | b[i + 3];
    if (len < 2) throw new RangeError('Damaged JPEG');
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
      if (m !== 0xc0 && m !== 0xc1) throw new RangeError('Progressive JPEG is not supported');
      const h = (b[i + 5] << 8) | b[i + 6], w = (b[i + 7] << 8) | b[i + 8], n = b[i + 9];
      if (!w || !h) throw new RangeError('Damaged JPEG');
      if (n !== 1 && n !== 3) throw new RangeError('Only grey or colour JPEG is supported');
      return { w, h, n };
    }
    i += 2 + len;
  }
  throw new RangeError('Damaged JPEG');
}
const enc = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 255);
const num = (x) => String(Math.round(x * 100) / 100);
// pages: [{ jpeg: Uint8Array }]; a4: fit each picture on an A4 page with a margin, else page = picture size (96 px per inch), or pw by ph points when given.
export function buildPdf(pages, { a4 = true } = {}) {
  if (!Array.isArray(pages) || pages.length < 1 || pages.length > 60) throw new RangeError('Choose from 1 to 60 pictures');
  const parts = [], offs = []; let len = 0;
  const put = (x) => { const u = typeof x === 'string' ? enc(x) : x; parts.push(u); len += u.length; };
  const obj = (n, head, stream) => { offs[n] = len; put(`${n} 0 obj\n${head}`); if (stream) { put('\nstream\n'); put(stream); put('\nendstream'); } put('\nendobj\n'); };
  put('%PDF-1.4\n');
  const kids = pages.map((_, k) => `${3 + k * 3} 0 R`).join(' ');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`);
  pages.forEach((p, k) => {
    const { w, h, n } = jpegInfo(p.jpeg), id = 3 + k * 3;
    let pw, ph, dw, dh, x, y;
    if (a4) { [pw, ph] = A4; const s = Math.min((pw - 40) / w, (ph - 40) / h); dw = w * s; dh = h * s; x = (pw - dw) / 2; y = (ph - dh) / 2; }
    else { pw = p.pw > 0 ? p.pw : w * 0.75; ph = p.ph > 0 ? p.ph : h * 0.75; dw = pw; dh = ph; x = 0; y = 0; }
    obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(pw)} ${num(ph)}] /Resources << /XObject << /Im0 ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
    const c = `q ${num(dw)} 0 0 ${num(dh)} ${num(x)} ${num(y)} cm /Im0 Do Q`;
    obj(id + 1, `<< /Length ${c.length} >>`, enc(c));
    obj(id + 2, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /${n === 1 ? 'DeviceGray' : 'DeviceRGB'} /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>`, p.jpeg);
  });
  const total = 3 + pages.length * 3, xr = len;
  put(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let i = 1; i < total; i++) put(`${String(offs[i]).padStart(10, '0')} 00000 n \n`);
  put(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
  const out = new Uint8Array(len); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
// Largest quality (0.1 to 0.9) whose PDF fits maxBytes. make(q) resolves to a PDF Uint8Array. Returns null if even 0.1 is too big.
export async function fitPdf(make, maxBytes) {
  const top = await make(0.9); if (top.length <= maxBytes) return { bytes: top, q: 0.9 };
  let best = await make(0.1); if (best.length > maxBytes) return null;
  let lo = 0.1, hi = 0.9, q = lo;
  for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2, b = await make(m); if (b.length <= maxBytes) { best = b; q = m; lo = m; } else hi = m; }
  return { bytes: best, q };
}
export function checkLimit(kb) {
  if (!Number.isFinite(kb) || kb < 20 || kb > 20000) throw new RangeError('Largest size must be from 20 to 20000 KB');
  return Math.floor(kb * 1000);
}
