import qrcode from '/assets/qr.js';
import { upiLink } from '/tools/upi-qr/upi.js';
import { saveFile, printPage } from '/assets/save.js';
const $ = (i) => document.getElementById(i), c = $('c'), g = c.getContext('2d');
qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
function draw() {
  const v = Object.fromEntries(['pa', 'pn', 'am', 'tn'].map((k) => [k, $(k).value]));
  $('sn').textContent = v.pn.trim() || 'Your name'; g.fillStyle = '#fff'; g.fillRect(0, 0, 640, 640); $('go').disabled = $('pr').disabled = true; $('sa').textContent = $('sp').textContent = '';
  try {
    const q = qrcode(0, 'M'); q.addData(upiLink(v)); q.make(); const n = q.getModuleCount(), u = Math.floor(640 / (n + 8)), o = Math.floor((640 - u * n) / 2);
    g.fillStyle = '#000'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(o + k * u, o + r * u, u, u);
    $('sp').textContent = v.pa.trim(); if (v.am.trim()) $('sa').textContent = '₹' + (+v.am).toLocaleString('en-IN', { minimumFractionDigits: 2 });
    $('m').textContent = ''; $('go').disabled = $('pr').disabled = false;
  } catch (e) { $('m').textContent = v.pa || v.pn ? e.message : 'Enter your UPI ID and name.'; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault(); draw();
$('go').onclick = () => c.toBlob((b) => saveFile(b, 'upi-qr.png'), 'image/png'); $('pr').onclick = printPage;
