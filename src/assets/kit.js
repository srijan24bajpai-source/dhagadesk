const $ = (i) => document.getElementById(i), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const BASE = [['photo', 'Photo', '/tools/form-photo/', '', [200, 230, 20, 50]], ['sign', 'Signature', '/tools/signature/', '0', [140, 60, 10, 20]], ['thumb', 'Left thumb impression', '/tools/signature/', '1', [240, 240, 20, 50]], ['decl', 'Handwritten declaration', '/tools/signature/', '2', [800, 400, 50, 100]]];
const FIELDS = [['w', 'Width, px'], ['h', 'Height, px'], ['min', 'Smallest, KB'], ['max', 'Largest, KB']];
let state; const start = () => Object.fromEntries(BASE.map(([id, , , , n]) => [id, { v: n.map(String), done: false }]));
function load() { state = start(); try { const s = JSON.parse(localStorage.getItem('examkit')); for (const [id] of BASE) if (Array.isArray(s?.[id]?.v) && s[id].v.length === 4) state[id] = { v: s[id].v.map((x) => String(x).replace(/\D/g, '').slice(0, 5)), done: s[id].done === true }; } catch { /* a bad or blocked list starts fresh */ } }
const save = () => { try { localStorage.setItem('examkit', JSON.stringify(state)); } catch { $('m').textContent = 'This browser is not saving your list.'; } };
function draw() {
  $('kit').replaceChildren(...BASE.map(([id, name, path, kind]) => {
    const s = state[id], a = el('a', { className: 'btn', textContent: `Make ${name.toLowerCase()}` }), bad = el('p', { className: 'msg bad' });
    const link = () => { const [w, h, min, max] = s.v.map(Number), ok = [w, h].every((n) => n >= 20 && n <= 4000) && max >= 2 && max <= 5000 && min < max; const q = new URLSearchParams(FIELDS.map(([k], i) => [k, s.v[i] || '0'])); if (kind) q.set('kind', kind); a.href = `${path}?${q}`; bad.textContent = ok ? '' : 'Check these numbers. Pixels are from 20 to 4000 and smallest KB must be below largest.'; };
    link();
    return el('li', {}, el('h3', { textContent: name }), el('div', { className: 'grid' }, ...FIELDS.map(([k, l], i) => el('label', {}, l, el('input', { inputMode: 'numeric', value: s.v[i], maxLength: 5, name: `${id}-${k}`, oninput: (e) => { s.v[i] = e.target.value.replace(/\D/g, '').slice(0, 5); link(); save(); } })))), bad, el('div', { className: 'row' }, a, el('label', { className: 'tick' }, el('input', { type: 'checkbox', checked: s.done, onchange: (e) => { s.done = e.target.checked; save(); } }), ' Ready')));
  }));
}
$('clear').onclick = () => { state = start(); save(); draw(); $('m').textContent = 'Cleared.'; }; load(); draw();
