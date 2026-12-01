import { layout, lines } from '/tools/photo-name-date/strip.js';
import { setDpi, padTo, fit, checkSpec } from '/tools/form-photo/jpeg.js';
import { openPhoto, jpegOf, drawCover } from '/assets/crop.js';
import { saveFile } from '/assets/save.js';
const $ = (i) => document.getElementById(i), c = $('c'), g = c.getContext('2d'); let img = null, result = null, job = 0, timer;
const say = (t, k = '') => { $('m').textContent = t; $('m').className = 'msg ' + k; };
async function make() {
  const id = ++job; result = null; $('go').disabled = true;
  try {
    const s = { w: +$('w').value, h: +$('h').value, min: +$('min').value, max: +$('max').value }; checkSpec(s); if (!img) return say('Choose a photo to begin.');
    const t = lines({ name: $('name').value, date: $('date').value, upper: $('upper').checked, format: $('format').value }), L = layout(s.w, s.h, t.length); say('Working');
    c.width = s.w; c.height = s.h; g.fillStyle = '#fff'; g.fillRect(0, 0, s.w, s.h); drawCover(g, img, 0, 0, L.photo.w, L.photo.h, +$('zoom').value, +$('x').value, +$('y').value);
    g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle';
    t.forEach((x, n) => { let px = L.line * 0.72; do { g.font = `600 ${px}px Mukta, "Noto Sans", Arial, sans-serif`; px -= 0.5; } while (px > 5 && g.measureText(x).width > s.w * 0.94); g.fillText(x, s.w / 2, L.strip.y + L.line * (n + 0.5)); });
    const r = await fit(jpegOf(c), Math.floor(s.max * 1000)); if (id !== job) return; if (!r) return say(`Even at the lowest quality this is over ${s.max} KB. Use a smaller width and height.`, 'bad');
    result = padTo(setDpi(r.bytes, 300), Math.min(Math.ceil(s.min * 1024), Math.floor(s.max * 1000))); $('go').disabled = false; say(`${s.w} × ${s.h} px, ${(result.length / 1024).toFixed(1)} KB`, 'good');
  } catch (e) { if (id === job) say(e.message, 'bad'); }
}
$('file').onchange = async () => { const f = $('file').files[0]; if (!f) return; try { img = await openPhoto(f); make(); } catch { img = null; say('That file could not be opened as a picture. Use a JPG or PNG.', 'bad'); } };
$('f').oninput = (e) => { if (e.target.id === 'file') return; clearTimeout(timer); timer = setTimeout(make, 150); }; $('f').onsubmit = (e) => e.preventDefault();
$('go').onclick = () => { if (result) saveFile(new Blob([result], { type: 'image/jpeg' }), 'photo-name-date.jpg'); };
