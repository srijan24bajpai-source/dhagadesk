// Joins PDFs (kept as they are) and JPG or PNG pictures (one per A4 page). lib is pdf-lib.
export const MAX_FILES = 30;
export function kind(b) { const s = String.fromCharCode(...b.subarray(0, 1024)); if (s.includes('%PDF-')) return 'pdf'; if (b[0] === 0xff && b[1] === 0xd8) return 'jpg'; if (b[0] === 0x89 && s.slice(1, 4) === 'PNG') return 'png'; return null; }
export async function merge(files, lib) {
  if (!Array.isArray(files) || !files.length || files.length > MAX_FILES) throw new RangeError(`Choose from 1 to ${MAX_FILES} files`); const out = await lib.PDFDocument.create();
  for (const { name, bytes } of files) {
    const k = kind(bytes); if (!k) throw new RangeError(`${name} is not a PDF, JPG or PNG`);
    try {
      if (k === 'pdf') { const d = await lib.PDFDocument.load(bytes); for (const p of await out.copyPages(d, d.getPageIndices())) out.addPage(p); }
      else { const i = k === 'jpg' ? await out.embedJpg(bytes) : await out.embedPng(bytes), land = i.width > i.height, W = land ? 842 : 595, H = land ? 595 : 842, s = Math.min((W - 40) / i.width, (H - 40) / i.height), p = out.addPage([W, H]); p.drawImage(i, { x: (W - i.width * s) / 2, y: (H - i.height * s) / 2, width: i.width * s, height: i.height * s }); }
    } catch (e) { if (e instanceof RangeError) throw e; throw new RangeError(/encrypt/i.test(e.message) ? `${name} is locked. Unlock it first.` : `${name} could not be read`); }
  }
  return { bytes: await out.save(), pages: out.getPageCount() };
}
