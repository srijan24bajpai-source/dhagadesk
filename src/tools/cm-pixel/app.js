import { toPx, fromPx } from '/tools/cm-pixel/convert.js';
const $ = (i) => document.getElementById(i);
function draw() { $('a').textContent = $('b').textContent = ''; try { $('a').textContent = `${toPx($('w').value, $('u').value, $('d').value)} × ${toPx($('h').value, $('u').value, $('d').value)} px`; $('m').textContent = ''; } catch (e) { $('m').textContent = e.message; } if ($('p').value) try { $('b').textContent = `${fromPx($('p').value, $('u').value, $('d').value)} ${$('u').value}`; $('n').textContent = ''; } catch (e) { $('n').textContent = e.message; } }
for (const k of ['f', 'g']) { $(k).oninput = draw; $(k).onsubmit = (e) => e.preventDefault(); } draw();
