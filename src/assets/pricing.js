import { buy, finish, restore, pass, unlockPass, serviceReceipt, refreshConfig } from '/assets/pay.js';
const $ = (i) => document.getElementById(i);
const say = (id, t, ok) => { const el = $(id); if (!el) return; el.textContent = t; el.className = 'msg ' + (ok ? 'good' : 'bad'); };
const dateIn = (ms) => new Date(ms).toLocaleDateString('en-IN');
const done = (p) => {
  const testTag = p.test ? ' (test payment)' : '';
  if (p.kind === 'unlock') {
    say('msg-unlock', `All tools unlocked on this device until ${dateIn(p.expires)}. Keep your payment ID: ${p.paymentId}${testTag}`, true);
  } else if (p.kind === 'service') {
    say('msg-business', `Payment confirmed for ${p.productName || 'your business plan'}. Payment ID: ${p.paymentId}${testTag}. Email asrservices7@gmail.com with this Payment ID if you have not sent your shop details yet.`, true);
  } else {
    say('msg', `Srijan Hub Pro is on until ${dateIn(p.expires)}. Keep your payment ID: ${p.paymentId}${testTag}`, true);
  }
};
if ($('msg-unlock')) { const u = unlockPass(); if (u) done(u); }
if ($('msg')) { const p = pass(); if (p) done(p); }
if ($('msg-business')) { const s = serviceReceipt(); if (s) done(s); }

const returned = location.search.includes('razorpay_payment_link_id');
finish().then((x) => { if (x) done(x); }).catch((e) => {
  if (!returned) return;
  const msg = `${e.message} You can also use Restore with the payment ID on your receipt.`;
  if ($('msg')) say('msg', msg);
  if ($('msg-unlock')) say('msg-unlock', msg);
  if ($('msg-business')) say('msg-business', msg);
});

const tester = new URLSearchParams(location.search).get('test') === '1';
const businessLabels = {
  'shop-monthly': 'Pay ₹999 via Razorpay',
  'website-care': 'Pay ₹499 via Razorpay',
  'website-one': 'Pay ₹5,500 via Razorpay',
  'website-domain': 'Pay ₹7,500 via Razorpay',
};
let enabled = false;
refreshConfig().then((c) => {
  if (c.enabled && c.test && !tester) c = { enabled: false }; // visitors cannot pay in test mode
  enabled = Boolean(c.enabled);
  if ($('buy-unlock')) { $('buy-unlock').disabled = !enabled; $('buy-unlock').textContent = enabled ? 'Unlock all tools for ₹49' : 'Payments open soon'; }
  if ($('test-unlock')) $('test-unlock').hidden = !(enabled && c.test);
  if ($('buy')) { $('buy').disabled = !enabled; $('buy').textContent = enabled ? 'Buy Pro for ₹299' : 'Payments open soon'; }
  if ($('test')) $('test').hidden = !(enabled && c.test);
  if ($('buy-business')) {
    const sel = $('bplan')?.value || 'shop-monthly';
    $('buy-business').disabled = !enabled;
    $('buy-business').textContent = enabled ? (businessLabels[sel] || 'Pay via Razorpay') : 'Payments open soon';
  }
  if ($('test-business')) $('test-business').hidden = !(enabled && c.test);
});

if ($('bplan')) {
  $('bplan').onchange = () => {
    if (enabled && $('buy-business')) $('buy-business').textContent = businessLabels[$('bplan').value] || 'Pay via Razorpay';
  };
}
if ($('buy-unlock')) {
  $('buy-unlock').onclick = async () => {
    $('buy-unlock').disabled = true; say('msg-unlock', 'Opening the Razorpay payment page', true);
    try { await buy('srijanhub-unlock-1y', { returnTo: '/pricing/' }); } catch (e) { say('msg-unlock', e.message); }
    $('buy-unlock').disabled = false;
  };
}
if ($('buy')) {
  $('buy').onclick = async () => {
    $('buy').disabled = true; say('msg', 'Opening the Razorpay payment page', true);
    try { await buy('srijanhub-pro-1y', { returnTo: '/pricing/' }); } catch (e) { say('msg', e.message); }
    $('buy').disabled = false;
  };
}
if ($('buy-business')) {
  $('buy-business').onclick = async () => {
    const plan = $('bplan')?.value || 'shop-monthly';
    const shop = $('bshop')?.value.trim() || '';
    const returnTo = location.pathname.startsWith('/business') ? '/business/' : '/pricing/';
    $('buy-business').disabled = true; say('msg-business', 'Opening the Razorpay payment page', true);
    try { await buy(plan, { shop, returnTo }); } catch (e) { say('msg-business', e.message); }
    $('buy-business').disabled = false;
  };
}
if ($('restore')) {
  $('restore').onsubmit = async (e) => {
    e.preventDefault(); const tell = (t, c) => { $('rm').textContent = t; $('rm').className = 'msg ' + c; };
    $('rb').disabled = true; tell('Checking with Razorpay', '');
    try {
      const p = await restore($('pid').value.trim(), $('em').value.trim());
      done(p);
      const label = p.kind === 'unlock' ? 'Tools unlock' : p.kind === 'service' ? (p.productName || 'Payment') : 'Pro';
      tell(`${label} restored on this device at ${new Date().toLocaleTimeString('en-IN')}. Valid until ${dateIn(p.expires)}.`, 'good');
    } catch (x) { tell(x.message, 'bad'); }
    $('rb').disabled = false;
  };
}
