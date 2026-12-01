import { setDpi, padTo, fit, checkSpec } from '/tools/form-photo/jpeg.js';
import { saveFile } from '/assets/save.js';
const $ = (i) => document.getElementById(i), c = $('c'), g = c.getContext('2d');
let img = null, job = 0, result = null;
const spec = () => ({ w: +$('w').value, h: +$('h').value, min: +$('min').value, max: +$('max').value });
const say = (t, ok) => { $('m').textContent = t; $('m').className = 'msg ' + (ok ? 'good' : 'bad'); };
const encode = (q) => new Promise((ok, no) => c.toBlob(async (b) => (b ? ok(new Uint8Array(await b.arrayBuffer())) : no(new Error('This browser could not make the photo'))), 'image/jpeg', q));
async function make() {
  const id = ++job; result = null; $('go').disabled = true;
  try {
    const s = spec(); checkSpec(s);
    if (!img) return;
    say('Working');
    c.width = s.w; c.height = s.h; g.fillStyle = '#fff'; g.fillRect(0, 0, s.w, s.h); g.imageSmoothingQuality = 'high';
    const k = Math.max(s.w / img.width, s.h / img.height) * +$('zoom').value, dw = img.width * k, dh = img.height * k;
    g.drawImage(img, (s.w - dw) / 2 + ((dw - s.w) / 2) * +$('x').value, (s.h - dh) / 2 + ((dh - s.h) / 2) * +$('y').value, dw, dh);
    const r = await fit(encode, Math.floor(s.max * 1000)); if (id !== job) return;
    if (!r) return say(`Even at the lowest quality this is over ${s.max} KB. Use a smaller width and height.`);
    const out = padTo(setDpi(r.bytes, 300), Math.min(Math.ceil(s.min * 1024), Math.floor(s.max * 1000))); result = out; $('go').disabled = false;
    say(`${s.w} × ${s.h} px, ${(out.length / 1024).toFixed(1)} KB${r.q < 0.4 ? '. Quality is low at this size, so check it before you upload.' : ''}`, true);
  } catch (e) { if (id === job) say(e.message); }
}
$('file').onchange = async () => { const f = $('file').files[0]; if (!f) return; try { img = await createImageBitmap(f); $('zoom').value = 1; $('x').value = $('y').value = 0; make(); } catch { img = null; say('That file could not be opened as a picture. Use a JPG or PNG.'); } };
$('preset').onchange = () => { const v = $('preset').value; if (v) ['w', 'h', 'min', 'max'].forEach((k, i) => { $(k).value = v.split(',')[i]; }); make(); };
for (const k of ['w', 'h', 'min', 'max', 'zoom', 'x', 'y']) $(k).oninput = () => { if ('whminmax'.includes(k) && k.length !== 1 || k === 'w' || k === 'h') $('preset').value = ''; make(); };
$('f').onsubmit = (e) => e.preventDefault();
$('go').onclick = () => { if (result) saveFile(new Blob([result], { type: 'image/jpeg' }), `photo-${c.width}x${c.height}.jpg`); };
