import { attendance } from '/tools/attendance/attendance.js';
const $ = (i) => document.getElementById(i), F = { attended: 'attended', held: 'held', required: 'required', left: 'left' }, c = (v, w) => `${v.toLocaleString('en-IN')} ${w}${v === 1 ? '' : 'es'}`;
function draw() {
  for (const k of ['a', 't', 'p']) $(k).textContent = '';
  if (!$('attended').value || !$('held').value || !$('required').value) { $('m').textContent = 'Enter classes attended, classes held and the required percentage.'; $('m').className = 'msg'; return; }
  try {
    const r = attendance(Object.fromEntries(Object.entries(F).map(([k, id]) => [k, $(id).value])));
    $('a').textContent = `${r.percent}% attendance`;
    if (r.meets) { $('t').textContent = r.canMiss ? `You can miss ${c(r.canMiss, 'class')} more and stay at ${r.required}% or above.` : `You are at the line. Missing the next class takes you below ${r.required}%.`; [$('m').textContent, $('m').className] = [`You meet the ${r.required}% you entered.`, 'msg good']; }
    else { $('t').textContent = r.mustAttend === null ? 'With 100% required, a missed class cannot be made up.' : `Attend the next ${c(r.mustAttend, 'class')} in a row to reach ${r.required}%.`; [$('m').textContent, $('m').className] = [`You are below the ${r.required}% you entered.`, 'msg bad']; }
    if (r.plan) $('p').textContent = r.plan.possible ? `Of the ${c(r.plan.left, 'class')} still to come, attend at least ${r.plan.mustAttend} and you can miss up to ${r.plan.canMiss}.` : `Even attending all ${c(r.plan.left, 'class')} still to come will not reach ${r.required}%.`;
  } catch (e) { $('m').textContent = e.message; $('m').className = 'msg bad'; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault();
