// Pure helpers for choosing how hard to squeeze a PDF.
export const SCALES = [2, 1.5, 1.15, 0.85], QUALITIES = [0.85, 0.65, 0.45, 0.28], MAX_PAGES = 60;
export function limitBytes(kb) { const n = Number(kb); if (!Number.isFinite(n) || n < 20 || n > 20000) throw new RangeError('Largest size must be from 20 to 20000 KB'); return Math.floor(n * 1000); }
// sizes[q] is the total bytes at quality q; overhead covers the PDF around the pictures.
export function bestQuality(sizes, pages, limit) { const over = 700 + pages * 420; const i = sizes.findIndex((s) => s + over <= limit); return i < 0 ? null : i; }
export function pageScale(w, h, scale, maxSide = 2600) { if (!(w > 0) || !(h > 0)) throw new RangeError('This page has no size'); return Math.min(scale, maxSide / Math.max(w, h)); }
export const safeName = (n) => (String(n || 'document').replace(/\.pdf$/i, '').replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').trim().slice(0, 60) || 'document') + '-small.pdf';
