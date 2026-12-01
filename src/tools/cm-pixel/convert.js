const IN = { cm: 2.54, mm: 25.4, inch: 1 };
const pos = (v, n, max) => { const x = Number(v); if (String(v ?? '').trim() === '' || !(x > 0) || x > max) throw new RangeError(`Enter ${n}`); return x; };
export function toPx(v, unit, dpi) { if (!Object.hasOwn(IN, unit)) throw new RangeError('Choose a unit'); return Math.round((pos(v, 'a size', 10000) / IN[unit]) * pos(dpi, 'DPI', 2400)); }
export function fromPx(px, unit, dpi) { if (!Object.hasOwn(IN, unit)) throw new RangeError('Choose a unit'); return Math.round((pos(px, 'pixels', 100000) / pos(dpi, 'DPI', 2400)) * IN[unit] * 100) / 100; }
