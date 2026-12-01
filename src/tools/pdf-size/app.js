import * as pdfjs from '/assets/pdfjs/pdf.js';
import { SCALES, QUALITIES, MAX_PAGES, limitBytes, bestQuality, pageScale, safeName } from '/tools/pdf-size/plan.js';
import { buildPdf } from '/tools/photos-to-pdf/pdf.js';
import { saveFile } from '/assets/save.js';
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/pdfjs/worker.js';
const $ = (i) => document.getElementById(i); let result = null, job = 0;
const say = (t, k = '') => { $('m').textContent = t; $('m').className = 'msg ' + k; };
const jpeg = (c, q) => new Promise((ok, no) => c.toBlob(async (b) => (b ? ok(new Uint8Array(await b.arrayBuffer())) : no(new Error('This browser could not make the PDF'))), 'image/jpeg', q));
async function renderAll(doc, scale, id) {
  const byQ = QUALITIES.map(() => []), totals = QUALITIES.map(() => 0);
  for (let n = 1; n <= doc.numPages; n++) {
    if (id !== job) return null; say(`Working on page ${n} of ${doc.numPages}`);
    const page = await doc.getPage(n), base = page.getViewport({ scale: 1 }), view = page.getViewport({ scale: pageScale(base.width, base.height, scale) }), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(view.width)); c.height = Math.max(1, Math.round(view.height)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: g, viewport: view }).promise;
    for (const [i, q] of QUALITIES.entries()) { const b = await jpeg(c, q); byQ[i].push({ jpeg: b, pw: base.width, ph: base.height }); totals[i] += b.length; }
    c.width = c.height = 0; page.cleanup();
  }
  return { byQ, totals };
}
async function make() {
  const id = ++job, f = $('file').files[0]; result = null; $('go').disabled = true; $('c').hidden = true; if (!f) return say('Choose a PDF to begin.');
  let doc; $('make').disabled = true;
  try {
    const limit = limitBytes($('max').value); if (f.size <= limit) return say(`This PDF is already ${(f.size / 1024).toFixed(1)} KB, which is inside your limit. You don't need to change it.`, 'good');
    if (f.size > 150 * 1024 * 1024) throw new RangeError('This PDF is over 150 MB. Use a smaller file.');
    doc = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false, enableXfa: false, disableAutoFetch: true }).promise;
    if (doc.numPages > MAX_PAGES) throw new RangeError(`This PDF has ${doc.numPages} pages. Up to ${MAX_PAGES} are allowed.`);
    for (const [k, s] of SCALES.entries()) {
      const r = await renderAll(doc, s, id); if (!r || id !== job) return; const q = bestQuality(r.totals, doc.numPages, limit); if (q === null) continue;
      const bytes = buildPdf(r.byQ[q], { a4: false }); if (bytes.length > limit) continue;
      result = { bytes, name: safeName(f.name) }; $('go').disabled = false; const img = await createImageBitmap(new Blob([r.byQ[q][0].jpeg], { type: 'image/jpeg' })); $('c').width = img.width; $('c').height = img.height; $('c').getContext('2d').drawImage(img, 0, 0); $('c').hidden = false;
      return say(`${(f.size / 1024).toFixed(1)} KB is now ${(bytes.length / 1024).toFixed(1)} KB, ${doc.numPages} page${doc.numPages > 1 ? 's' : ''}.${k > 1 || q > 2 ? ' Quality is low at this size, so read it before you upload.' : ''}`, 'good');
    }
    say(`Even at the lowest quality this is over ${$('max').value} KB. Use fewer pages or raise the limit.`, 'bad');
  } catch (e) { if (id === job) say(e?.name === 'PasswordException' ? 'This PDF is locked. Unlock it first.' : e?.name === 'InvalidPDFException' ? 'That file could not be opened as a PDF.' : e.message, 'bad'); }
  finally { $('make').disabled = false; doc?.destroy(); }
}
$('f').onsubmit = (e) => { e.preventDefault(); make(); }; $('file').onchange = () => { job++; result = null; $('go').disabled = true; $('c').hidden = true; say($('file').files[0] ? 'Press Make it smaller.' : 'Choose a PDF to begin.'); };
$('go').onclick = () => { if (result) saveFile(new Blob([result.bytes], { type: 'application/pdf' }), result.name); };
