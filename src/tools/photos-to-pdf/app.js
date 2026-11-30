import { buildPdf, fitPdf, checkLimit } from '/tools/photos-to-pdf/pdf.js';
import { saveFile } from '/assets/save.js';
const $ = (i) => document.getElementById(i);
let items = [], job = 0, result = null;
const say = (t, ok) => { $('m').textContent = t; $('m').className = 'msg ' + (ok ? 'good' : 'bad'); };
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const jpeg = (img, scale, q) => new Promise((ok, no) => {
  const c = document.createElement('canvas'), w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
  c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h);
  c.toBlob(async (b) => (b ? ok(new Uint8Array(await b.arrayBuffer())) : no(new Error('This browser could not make the PDF'))), 'image/jpeg', q);
});
function drawList() {
  const b = (textContent, disabled, onclick) => el('button', { type: 'button', className: 'quiet', textContent, disabled, onclick });
  const swap = (i, j) => { [items[i], items[j]] = [items[j], items[i]]; drawList(); make(); };
  $('list').replaceChildren(...items.map((it, i) => el('li', { className: 'inv' }, el('p', { className: 'pre', textContent: it.name }), el('div', { className: 'row' },
    b('Up', i === 0, () => swap(i, i - 1)), b('Down', i === items.length - 1, () => swap(i, i + 1)), b('Remove', false, () => { items.splice(i, 1); drawList(); make(); })))));
}
async function pages(s, q) { const out = []; for (const it of items) out.push({ jpeg: await jpeg(it.img, s, q) }); return out; }
async function make() {
  const id = ++job; result = null; $('go').disabled = true;
  try {
    if (!items.length) return say('Choose one or more photos to begin.');
    const limit = checkLimit(+$('max').value), a4 = $('page').value === '1';
    for (const scale of [1, 0.75, 0.55, 0.4]) {
      const longest = Math.max(...items.map((it) => Math.max(it.img.width, it.img.height))), s = scale * Math.min(1, 1800 / longest);
      const r = await fitPdf(async (q) => buildPdf(await pages(s, q), { a4 }), limit);
      if (id !== job) return;
      if (r) { result = r.bytes; $('go').disabled = false; return say(`${items.length} page${items.length > 1 ? 's' : ''}, ${(r.bytes.length / 1024).toFixed(1)} KB${r.q < 0.35 ? '. Quality is low at this size, so check it before you upload.' : ''}`, true); }
    }
    say(`Even at the lowest quality this is over ${$('max').value} KB. Use fewer photos or raise the limit.`);
  } catch (e) { if (id === job) say(e.message); }
}
// Phone photos are huge in memory, so each is shrunk as it is opened and the original is released.
async function open(f) {
  const img = await createImageBitmap(f), k = Math.min(1, 1800 / Math.max(img.width, img.height)); if (k === 1) return img;
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height); img.close(); return c;
}
$('file').onchange = async () => {
  const files = [...$('file').files]; let bad = 0, extra = 0; $('file').disabled = true; $('go').disabled = true; say('Opening photos', true);
  for (const f of files) { if (items.length >= 50) { extra++; continue; } try { items.push({ name: f.name, img: await open(f) }); } catch { bad++; } }
  $('file').value = ''; $('file').disabled = false; drawList(); await make();
  const notes = [bad && `${bad} file${bad > 1 ? 's' : ''} could not be opened as a picture. Use JPG or PNG.`, extra && `${extra} left out, because the limit is 50 photos.`].filter(Boolean);
  if (notes.length) $('n').textContent = notes.join(' '); else $('n').textContent = '';
};
$('max').oninput = make; $('page').onchange = make; $('f').onsubmit = (e) => e.preventDefault();
$('go').onclick = () => { if (result) saveFile(new Blob([result], { type: 'application/pdf' }), 'photos.pdf'); };
