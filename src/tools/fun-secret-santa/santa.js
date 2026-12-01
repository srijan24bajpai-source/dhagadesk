// Secret Santa draw: pure logic. Nobody draws themselves, and listed pairs never draw each other.
export const MIN = 3, MAX = 60;
function randInt(n) { const lim = Math.floor(0x100000000 / n) * n, b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= lim); return b[0] % n; }
export function parseNames(text) {
  const names = [], seen = new Set();
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const n = raw.trim().replace(/\s+/g, ' '); if (!n) continue;
    if (n.length > 40) throw new RangeError(`"${n.slice(0, 20)}..." is too long. Keep each name under 40 letters.`);
    if (n.includes(',')) throw new RangeError('Write one name per line, without commas.');
    const k = n.toLowerCase(); if (seen.has(k)) throw new RangeError(`"${n}" is listed twice. Make each name different, for example add an initial.`);
    seen.add(k); names.push(n);
  }
  if (names.length < MIN) throw new RangeError(`Add at least ${MIN} names, one per line.`);
  if (names.length > MAX) throw new RangeError(`Up to ${MAX} names are allowed.`);
  return names;
}
export function parsePairs(text, names) {
  const idx = new Map(names.map((n, i) => [n.toLowerCase(), i])), pairs = [];
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    if (!raw.trim()) continue;
    const parts = raw.split(',').map((s) => s.trim().replace(/\s+/g, ' '));
    if (parts.length !== 2 || !parts[0] || !parts[1]) throw new RangeError(`"${raw.trim()}": write two names with a comma, like Asha, Ravi.`);
    const [a, b] = parts.map((p) => idx.get(p.toLowerCase()));
    if (a === undefined || b === undefined) throw new RangeError(`"${raw.trim()}": both names must be in the list above.`);
    if (a === b) throw new RangeError(`"${raw.trim()}": that is the same person twice.`);
    pairs.push([a, b]);
  }
  return pairs;
}
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// Returns [{ giver, receiver }] in the order of the list. rnd(n) gives an integer from 0 to n-1 (tests pass their own).
export function draw(names, pairs = [], rnd = randInt) {
  const n = names.length; if (n < MIN) throw new RangeError(`Add at least ${MIN} names.`);
  const bad = Array.from({ length: n }, (_, i) => new Set([i]));
  for (const [a, b] of pairs) { bad[a].add(b); bad[b].add(a); }
  const to = new Array(n).fill(-1), taken = new Array(n).fill(false); let steps = 0;
  const order = shuffle([...Array(n).keys()].sort((x, y) => bad[y].size - bad[x].size), rnd);
  const go = (k) => {
    if (k === n) return true;
    const g = order[k], opts = shuffle([...Array(n).keys()].filter((r) => !taken[r] && !bad[g].has(r)), rnd);
    for (const r of opts) { if (++steps > 200000) return false; to[g] = r; taken[r] = true; if (go(k + 1)) return true; taken[r] = false; to[g] = -1; }
    return false;
  };
  if (!go(0)) throw new RangeError('No draw is possible with these rules. Remove a pair and try again.');
  return names.map((g, i) => ({ giver: g, receiver: names[to[i]] }));
}
export function note({ giver, receiver, budget, date }) {
  const b = String(budget ?? '').trim(), d = String(date ?? '').trim();
  return `Secret Santa: ${giver}, you give a gift to ${receiver}.${b ? ` Budget: ${b}.` : ''}${d ? ` Gift exchange: ${d}.` : ''} Keep it a secret.`;
}
