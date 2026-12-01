// Places a photo and a signature in one picture.
export function join({ w, h, place, share }) {
  const s = Number(share) / 100; if (!Number.isInteger(w) || !Number.isInteger(h) || w < 60 || h < 60) throw new RangeError('Width and height must be at least 60 pixels'); if (!(s >= 0.1 && s <= 0.6)) throw new RangeError('Signature space must be from 10 to 60 percent');
  if (place === 'below') { const q = Math.round(h * s); return { photo: { x: 0, y: 0, w, h: h - q }, sign: { x: 0, y: h - q, w, h: q } }; }
  if (place === 'right') { const q = Math.round(w * s); return { photo: { x: 0, y: 0, w: w - q, h }, sign: { x: w - q, y: 0, w: q, h } }; }
  throw new RangeError('Choose where the signature goes');
}
