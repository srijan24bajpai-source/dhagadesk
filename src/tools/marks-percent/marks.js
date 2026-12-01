const num = (v, name) => { const n = Number(v); if (String(v).trim() === '' || !Number.isFinite(n) || n < 0 || n > 100000) throw new RangeError(`Enter ${name}`); return n; };
export function percent(rows) {
  const used = rows.filter((r) => String(r.got ?? '').trim() !== '' || String(r.max ?? '').trim() !== ''); if (!used.length) throw new RangeError('Enter your marks'); let got = 0, max = 0;
  for (const r of used) { const g = num(r.got, 'marks for every subject'), m = num(r.max, 'the maximum for every subject'); if (!m) throw new RangeError('Maximum marks must be above zero'); if (g > m) throw new RangeError('Marks cannot be above the maximum'); got += g; max += m; }
  const exact = (got * 100) / max; return { got: Math.round(got * 100) / 100, max: Math.round(max * 100) / 100, two: (Math.floor(exact * 100 + 1e-9) / 100).toFixed(2), rounded: exact.toFixed(2) };
}
export function cgpa(v, factor) { const c = num(v, 'your CGPA'), f = num(factor, 'the number your university multiplies by'); if (!f) throw new RangeError('Enter the number your university multiplies by'); const p = c * f; if (p > 100) throw new RangeError('That gives more than 100 percent. Check both numbers.'); return (Math.round(p * 100) / 100).toFixed(2); }
