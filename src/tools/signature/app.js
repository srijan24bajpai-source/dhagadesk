import { clean, inkBox } from '/tools/signature/clean.js';
import { setDpi, padTo, fit, checkSpec } from '/tools/form-photo/jpeg.js';
import { saveFile } from '/assets/save.js';
const $ = (i) => document.getElementById(i), c = $('c'), g = c.getContext('2d'); let src = null, result = null, job = 0, timer;
const say = (t, k = '') => { $('m').textContent = t; $('m').className = 'msg ' + k; };
const encode = (q) => new Promise((ok, no) => c.toBlob(async (b) => (b ? ok(new Uint8Array(await b.arrayBuffer())) : no(new Error('This browser could not make the picture'))), 'image/jpeg', q));
async function make() {
  const id = ++job; result = null; $('go').disabled = true;
  try {
    const s = { w: +$('w').value, h: +$('h').value, min: +$('min').value, max: +$('max').value }; checkSpec(s); if (!src) return; say('Working');
    const cw = src.width, ch = src.height, d = clean(src.data, +$('str').value), box = inkBox(d, cw, ch); if (!box) return say('Nothing found. Use a darker pen, or move Cleaning left.', 'bad');
    const t = document.createElement('canvas'); t.width = cw; t.height = ch; t.getContext('2d').putImageData(new ImageData(d, cw, ch), 0, 0);
    c.width = s.w; c.height = s.h; g.fillStyle = '#fff'; g.fillRect(0, 0, s.w, s.h); g.imageSmoothingQuality = 'high'; const k = Math.min(s.w / box.w, s.h / box.h); g.drawImage(t, box.x, box.y, box.w, box.h, (s.w - box.w * k) / 2, (s.h - box.h * k) / 2, box.w * k, box.h * k);
    const r = await fit(encode, Math.floor(s.max * 1000)); if (id !== job) return; if (!r) return say(`Even at the lowest quality this is over ${s.max} KB. Use a smaller width and height.`, 'bad');
    result = padTo(setDpi(r.bytes, 300), Math.min(Math.ceil(s.min * 1024), Math.floor(s.max * 1000))); $('go').disabled = false; say(`${s.w} × ${s.h} px, ${(result.length / 1024).toFixed(1)} KB`, 'good');
  } catch (e) { if (id === job) say(e.message, 'bad'); }
}
$('file').onchange = async () => { const f = $('file').files[0]; if (!f) return; try { const i = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(i.width, i.height)), t = document.createElement('canvas'); t.width = Math.max(1, Math.round(i.width * k)); t.height = Math.max(1, Math.round(i.height * k)); const x = t.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, t.height); x.drawImage(i, 0, 0, t.width, t.height); i.close(); src = x.getImageData(0, 0, t.width, t.height); make(); } catch { src = null; say('That file could not be opened as a picture. Use a JPG or PNG.', 'bad'); } };
$('kind').onchange = () => { ['w', 'h', 'min', 'max'].forEach((k, n) => { $(k).value = $('kind').value.split(',')[n]; }); make(); };
for (const k of ['str', 'w', 'h', 'min', 'max']) $(k).oninput = () => { clearTimeout(timer); timer = setTimeout(make, 150); }; $('f').onsubmit = (e) => e.preventDefault();
$('go').onclick = () => { if (result) saveFile(new Blob([result], { type: 'image/jpeg' }), ['signature.jpg', 'thumb.jpg', 'declaration.jpg'][$('kind').selectedIndex]); };
