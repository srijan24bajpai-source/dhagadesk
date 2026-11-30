import { buy, finish, restore, pass, refreshConfig } from '/assets/pay.js';
const $ = (i) => document.getElementById(i);
const say = (t, ok) => { $('msg').textContent = t; $('msg').className = 'msg ' + (ok ? 'good' : 'bad'); };
const done = (p) => say(`Srijan Hub Pro is on until ${new Date(p.expires).toLocaleDateString('en-IN')}. Keep your payment ID: ${p.paymentId}${p.test ? ' (test payment)' : ''}`, true);
const p = pass(); if (p) done(p);
const returned = location.search.includes('razorpay_payment_link_id');
finish().then((x) => { if (x) done(x); }).catch((e) => { if (returned) say(`${e.message} You can also use Restore with the payment ID on your receipt.`); });
const tester = new URLSearchParams(location.search).get('test') === '1';
refreshConfig().then((c) => { if (c.enabled && c.test && !tester) c = { enabled: false }; // visitors cannot pay in test mode
  $('buy').disabled = !c.enabled; $('buy').textContent = c.enabled ? 'Buy Pro for ₹299' : 'Payments open soon'; $('test').hidden = !(c.enabled && c.test); });
$('buy').onclick = async () => { $('buy').disabled = true; say('Opening the Razorpay payment page', true); try { await buy(); } catch (e) { say(e.message); } $('buy').disabled = false; };
$('restore').onsubmit = async (e) => {
  e.preventDefault(); const tell = (t, c) => { $('rm').textContent = t; $('rm').className = 'msg ' + c; };
  $('rb').disabled = true; tell('Checking with Razorpay', '');
  try { const p = await restore($('pid').value.trim(), $('em').value.trim()); done(p); tell(`Pass restored on this device at ${new Date().toLocaleTimeString('en-IN')}. Pro is on until ${new Date(p.expires).toLocaleDateString('en-IN')}.`, 'good'); }
  catch (x) { tell(x.message, 'bad'); }
  $('rb').disabled = false;
};
