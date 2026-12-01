import { parseNames, parsePairs, draw, note } from '/tools/fun-secret-santa/santa.js';
const $ = (i) => document.getElementById(i); let result = [];
function hide() { $('shown').hidden = true; $('out').textContent = ''; }
function show(p) { $('out').textContent = note({ ...p, budget: $('budget').value, date: $('date').value }); $('shown').hidden = false; $('m').textContent = 'Read it, then press Hide before passing the phone.'; $('m').className = 'msg'; }
function run() {
  hide(); result = [];
  try {
    const names = parseNames($('names').value); result = draw(names, parsePairs($('pairs').value, names));
    $('list').replaceChildren(...result.map((p) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.className = 'quiet'; b.textContent = p.giver; b.onclick = () => show(p); li.append(b); return li; }));
    $('m').textContent = 'Drawn. Each person taps their own name.'; $('m').className = 'msg good'; $('again').disabled = false;
  } catch (e) { $('list').replaceChildren(); $('m').textContent = e.message; $('m').className = 'msg bad'; $('again').disabled = true; }
}
$('go').onclick = run; $('again').onclick = run; $('hide').onclick = () => { hide(); $('m').textContent = 'Hidden. Pass the phone on.'; };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('out').textContent); $('m').textContent = 'Copied'; } catch { $('m').textContent = 'Copy is blocked here. Select the text and copy it.'; } };
$('f').onsubmit = (e) => e.preventDefault();
for (const k of ['names', 'pairs']) $(k).oninput = () => { $('list').replaceChildren(); hide(); result = []; $('again').disabled = true; };
