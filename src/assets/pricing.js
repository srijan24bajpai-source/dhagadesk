import { buy, createOrder, verifyOrder, finish, restore, pass, unlockPass, serviceReceipt, refreshConfig } from '/assets/pay.js';
import qrcode from '/assets/qr.js';
const $ = (i) => document.getElementById(i);
const say = (id, t, ok) => { const el = $(id); if (!el) return; el.textContent = t; el.className = 'msg ' + (ok ? 'good' : 'bad'); };
const dateIn = (ms) => new Date(ms).toLocaleDateString('en-IN');
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };

function qrDataUrl(text) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  return q.createDataURL(6, 2);
}

function renderQrBox(boxId, url, title, note, extra) {
  const box = $(boxId);
  if (!box) return;
  const img = el('img', { className: 'shot', src: qrDataUrl(url), alt: title });
  const dl = el('a', { className: 'btn quiet', href: img.src, download: 'srijanhub-payment-qr.gif', textContent: 'Download QR' });
  const open = el('a', { className: 'btn', href: url, target: '_blank', rel: 'noopener', textContent: url.startsWith('upi://') ? 'Open UPI App' : 'Open Payment Link' });
  box.replaceChildren(
    el('p', { textContent: title }),
    img,
    el('p', { className: 'meta', textContent: note }),
    el('p', { className: 'row' }, open, dl, ...(extra || []))
  );
  box.hidden = false;
}

let pollTimer = null;
function stopPoll() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }

const done = (p) => {
  stopPoll();
  const testTag = p.test ? ' (test payment)' : '';
  if (p.kind === 'unlock') {
    if ($('qr-unlock-box')) $('qr-unlock-box').hidden = true;
    say('msg-unlock', `All tools unlocked on this device until ${dateIn(p.expires)}. Keep your payment ID: ${p.paymentId}${testTag}`, true);
  } else if (p.kind === 'service') {
    if ($('qr-business-box')) $('qr-business-box').hidden = true;
    say('msg-business', `Payment confirmed for ${p.productName || 'your business plan'}. Payment ID: ${p.paymentId}${testTag}. Email asrservices7@gmail.com with this Payment ID if you have not sent your shop details yet.`, true);
  } else {
    if ($('qr-pro-box')) $('qr-pro-box').hidden = true;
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

async function startQrCheckout(product, opts, btnId, boxId, msgId, label) {
  stopPoll();
  const btn = $(btnId);
  if (btn) btn.disabled = true;
  say(msgId, 'Generating Razorpay payment QR…', true);
  try {
    const order = await createOrder(product, opts);
    const checkBtn = el('button', {
      type: 'button',
      className: 'quiet',
      textContent: "I've paid — check now",
      onclick: async () => {
        checkBtn.disabled = true;
        try { const p = await verifyOrder(order); done(p); }
        catch (err) { say(msgId, err.message); }
        checkBtn.disabled = false;
      },
    });
    renderQrBox(
      boxId,
      order.url,
      `Scan to pay (${label})`,
      'Scan this QR with your phone camera or open the payment link for UPI QR, GPay, PhonePe, or cards. This page unlocks automatically once paid.',
      [checkBtn]
    );
    say(msgId, 'QR ready. Waiting for payment confirmation…', true);
    let tries = 0;
    pollTimer = setInterval(async () => {
      tries += 1;
      if (tries > 75) { stopPoll(); return; }
      try { const p = await verifyOrder(order); done(p); } catch {}
    }, 4000);
  } catch (e) {
    say(msgId, e.message);
  }
  if (btn) btn.disabled = false;
}

refreshConfig().then((c) => {
  if ($('qr-manual-unlock')) {
    const fallbackUrl = c.upiId
      ? `upi://pay?pa=${encodeURIComponent(c.upiId)}&pn=${encodeURIComponent('ASR Services Private Limited')}&am=49.00&cu=INR&tn=${encodeURIComponent('Unlock Srijan Hub')}`
      : 'https://razorpay.me/@asrservicesprivatelimited';
    renderQrBox(
      'qr-manual-unlock',
      fallbackUrl,
      c.upiId ? 'Scan with any UPI app to pay ₹49' : 'Scan to open razorpay.me/@asrservicesprivatelimited',
      c.upiId ? `UPI ID: ${c.upiId} · Amount: ₹49` : 'Enter ₹49 and write "Unlock" + your email in the note.'
    );
  }
  if (c.enabled && c.test && !tester) c = { enabled: false }; // visitors cannot pay in test mode
  enabled = Boolean(c.enabled);
  if ($('manual-unlock-details')) $('manual-unlock-details').open = !enabled;
  if ($('buy-unlock')) { $('buy-unlock').disabled = !enabled; $('buy-unlock').textContent = enabled ? 'Unlock all tools for ₹49' : 'Payments open soon'; }
  if ($('qr-unlock')) $('qr-unlock').hidden = !enabled;
  if ($('test-unlock')) $('test-unlock').hidden = !(enabled && c.test);
  if ($('buy')) { $('buy').disabled = !enabled; $('buy').textContent = enabled ? 'Buy Pro for ₹299' : 'Payments open soon'; }
  if ($('qr-pro')) $('qr-pro').hidden = !enabled;
  if ($('test')) $('test').hidden = !(enabled && c.test);
  if ($('buy-business')) {
    const sel = $('bplan')?.value || 'shop-monthly';
    $('buy-business').disabled = !enabled;
    $('buy-business').textContent = enabled ? (businessLabels[sel] || 'Pay via Razorpay') : 'Payments open soon';
  }
  if ($('qr-business')) $('qr-business').hidden = !enabled;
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
if ($('qr-unlock')) {
  $('qr-unlock').onclick = () => startQrCheckout('srijanhub-unlock-1y', { returnTo: '/pricing/' }, 'qr-unlock', 'qr-unlock-box', 'msg-unlock', '₹49 Unlock');
}
if ($('buy')) {
  $('buy').onclick = async () => {
    $('buy').disabled = true; say('msg', 'Opening the Razorpay payment page', true);
    try { await buy('srijanhub-pro-1y', { returnTo: '/pricing/' }); } catch (e) { say('msg', e.message); }
    $('buy').disabled = false;
  };
}
if ($('qr-pro')) {
  $('qr-pro').onclick = () => startQrCheckout('srijanhub-pro-1y', { returnTo: '/pricing/' }, 'qr-pro', 'qr-pro-box', 'msg', '₹299 Pro');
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
if ($('qr-business')) {
  $('qr-business').onclick = () => {
    const plan = $('bplan')?.value || 'shop-monthly';
    const shop = $('bshop')?.value.trim() || '';
    const returnTo = location.pathname.startsWith('/business') ? '/business/' : '/pricing/';
    startQrCheckout(plan, { shop, returnTo }, 'qr-business', 'qr-business-box', 'msg-business', plan);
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
