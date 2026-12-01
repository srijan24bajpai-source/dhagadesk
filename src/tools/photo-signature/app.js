import { join } from '/tools/photo-signature/join.js';
import { clean, inkBox } from '/tools/signature/clean.js';
import { setDpi, padTo, fit, checkSpec } from '/tools/form-photo/jpeg.js';
import { openPhoto, jpegOf, drawCover, drawContain } from '/assets/crop.js';
import { saveFile } from '/assets/save.js';
const $ = (i) => document.getElementById(i), c = $('c'), g = c.getContext('2d'); let img = null, sig = null, result = null, job = 0, timer;
const say = (t, k = '') => { $('m').textContent = t; $('m').className = 'msg ' + k; };
function tidy(src) { if (!$('tidy').checked) return src; const x = src.getContext('2d'), d = clean(x.getImageData(0, 0, src.width, src.height).data, 50), b = inkBox(d, src.width, src.height); if (!b) throw new Error('No signature found. Use a darker pen.'); const t = document.createElement('canvas'); t.width = src.width; t.height = src.height; t.getContext('2d').putImageData(new ImageData(d, src.width, src.height), 0, 0); const o = document.createElement('canvas'); o.width = b.w; o.height = b.h; o.getContext('2d').drawImage(t, -b.x, -b.y); return o; }
async function make() {
  const id = ++job; result = null; $('go').disabled = true;
  try {
    const s = { w: +$('w').value, h: +$('h').value, min: +$('min').value, max: +$('max').value }; checkSpec(s); const L = join({ w: s.w, h: s.h, place: $('place').value, share: $('share').value }); if (!img || !sig) return say(!img ? 'Choose a photo.' : 'Choose a signature.'); say('Working');
    c.width = s.w; c.height = s.h; g.fillStyle = '#fff'; g.fillRect(0, 0, s.w, s.h); drawCover(g, img, L.photo.x, L.photo.y, L.photo.w, L.photo.h, +$('zoom').value); const m = Math.round(Math.min(L.sign.w, L.sign.h) * 0.08); drawContain(g, tidy(sig), L.sign.x + m, L.sign.y + m, L.sign.w - 2 * m, L.sign.h - 2 * m);
    const r = await fit(jpegOf(c), Math.floor(s.max * 1000)); if (id !== job) return; if (!r) return say(`Even at the lowest quality this is over ${s.max} KB. Use a smaller width and height.`, 'bad');
    result = padTo(setDpi(r.bytes, 300), Math.min(Math.ceil(s.min * 1024), Math.floor(s.max * 1000))); $('go').disabled = false; say(`${s.w} × ${s.h} px, ${(result.length / 1024).toFixed(1)} KB`, 'good');
  } catch (e) { if (id === job) say(e.message, 'bad'); }
}
for (const k of ['file', 'sig']) $(k).onchange = async () => { const f = $(k).files[0]; if (!f) return; try { const p = await openPhoto(f, k === 'sig' ? 1400 : 2400); if (k === 'sig') sig = p; else img = p; make(); } catch { say('That file could not be opened as a picture. Use a JPG or PNG.', 'bad'); } };
$('f').oninput = (e) => { if (e.target.type === 'file') return; clearTimeout(timer); timer = setTimeout(make, 150); }; $('f').onsubmit = (e) => e.preventDefault();
$('go').onclick = () => { if (result) saveFile(new Blob([result], { type: 'image/jpeg' }), 'photo-signature.jpg'); };
