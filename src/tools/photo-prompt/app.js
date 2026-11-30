import { STYLES, LIGHT, FRAME, RATIO, build } from '/tools/photo-prompt/prompt.js';
const $ = (i) => document.getElementById(i);
for (const [id, map] of [['style', STYLES], ['light', LIGHT], ['frame', FRAME], ['ratio', RATIO]]) $(id).append(...Object.entries(map).map(([value, v]) => Object.assign(document.createElement('option'), { value, textContent: Array.isArray(v) ? v[0] : v })));
function draw() { $('m').textContent = ''; const v = Object.fromEntries(['style', 'light', 'frame', 'ratio', 'outfit', 'extra'].map((k) => [k, $(k).value])); $('out').textContent = build({ ...v, keep: $('keep').checked }); }
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault(); draw();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent); $('m').textContent = 'Prompt copied'; } catch { $('m').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
