import { check } from '/tools/exam-age/age.js';
const $ = (i) => document.getElementById(i), F = ['dob', 'on', 'min', 'max', 'relax'], n = (v, w) => `${v} ${w}${v === 1 ? '' : 's'}`;
const T = { ok: ['Inside the age limit you entered.', 'good'], under: ['Below the lowest age you entered.', 'bad'], over: ['Above the highest age you entered.', 'bad'], edge: ['You reach the highest age exactly on this date. Check the notice wording.', 'bad'], none: ['Add the age limit from the notice to check it.', ''] };
function draw() {
  $('a').textContent = $('t').textContent = '';
  if (!$('dob').value || !$('on').value) { $('m').textContent = 'Enter both dates.'; $('m').className = 'msg'; return; }
  try { const r = check(Object.fromEntries(F.map((k) => [k, $(k).value]))); $('a').textContent = `${n(r.years, 'year')}, ${n(r.months, 'month')}, ${n(r.days, 'day')}`; $('t').textContent = `${r.totalDays.toLocaleString('en-IN')} days in all`; [$('m').textContent, $('m').className] = [T[r.result][0], 'msg ' + T[r.result][1]]; }
  catch (e) { $('m').textContent = e.message; $('m').className = 'msg bad'; }
}
$('f').oninput = draw; $('f').onsubmit = (e) => e.preventDefault();
