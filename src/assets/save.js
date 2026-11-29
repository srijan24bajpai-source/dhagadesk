// The Android app has no downloads or printing of its own, so it offers a small bridge.
const app = () => window.DhagaApp;
const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };
export async function saveFile(blob, name) {
  if (app()) return app().save(name, blob.type, b64(new Uint8Array(await blob.arrayBuffer())));
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
export const printPage = () => (app() ? app().print() : window.print());
