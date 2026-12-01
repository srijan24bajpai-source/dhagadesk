import * as pdfjs from '/assets/pdfjs/pdf.js';
import { pickPages } from '/tools/pdf-to-jpg/pages.js';
import { pageScale } from '/tools/pdf-size/plan.js';
import { fit, setDpi } from '/tools/form-photo/jpeg.js';
import { jpegOf } from '/assets/crop.js';
import { saveFile } from '/assets/save.js';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/pdfjs/worker.js';
const $ = (i) => document.getElementById(i), say = (t, k = '') => { $('m').textContent = t; $('m').className = 'msg ' + k; }; let job = 0;
$('f').onsubmit = async (e) => {
  e.preventDefault(); const id = ++job, f = $('file').files[0]; $('list').replaceChildren(); if (!f) return say('Choose a PDF to begin.'); let doc; $('make').disabled = true;
  try {
    const max = +$('max').value; if (!(max >= 10 && max <= 5000)) throw new RangeError('Largest size must be from 10 to 5000 KB'); if (f.size > 150 * 1024 * 1024) throw new RangeError('This PDF is over 150 MB. Use a smaller file.');
    doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false, enableXfa: false }).promise; let made = 0;
    for (const n of pickPages($('pages').value, doc.numPages)) {
      if (id !== job) return; say(`Working on page ${n}`); const page = await doc.getPage(n), b = page.getViewport({ scale: 1 }); let r = null;
      for (const s of [2.2, 1.6, 1.1, 0.75]) { const v = page.getViewport({ scale: pageScale(b.width, b.height, s) }), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(v.width)); c.height = Math.max(1, Math.round(v.height)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); await page.render({ canvasContext: g, viewport: v }).promise; r = await fit(jpegOf(c), max * 1000); const wh = `${c.width} × ${c.height} px`; c.width = c.height = 0; if (r && (r.q > 0.3 || s === 0.75)) { r.wh = wh; break; } r = s === 0.75 ? r : null; }
      page.cleanup(); const d = document.createElement('div'); d.className = 'inv'; const p = document.createElement('p'); if (!r) { p.textContent = `Page ${n}: too detailed for ${max} KB. Raise the limit.`; d.append(p); } else { const bytes = setDpi(r.bytes, 200), b2 = document.createElement('button'); p.textContent = `Page ${n}: ${r.wh}, ${(bytes.length / 1024).toFixed(1)} KB`; b2.type = 'button'; b2.className = 'quiet'; b2.textContent = `Save page ${n}`; b2.onclick = () => saveFile(new Blob([bytes], { type: 'image/jpeg' }), `page-${n}.jpg`); d.append(p, b2); made++; } $('list').append(d);
    }
    say(made ? `${made} picture${made > 1 ? 's' : ''} ready.` : 'No picture fitted the limit.', made ? 'good' : 'bad');
  } catch (x) { if (id === job) say(x?.name === 'PasswordException' ? 'This PDF is locked. Unlock it first.' : x?.name === 'InvalidPDFException' ? 'That file could not be opened as a PDF.' : x.message, 'bad'); } finally { $('make').disabled = false; doc?.destroy(); }
};
