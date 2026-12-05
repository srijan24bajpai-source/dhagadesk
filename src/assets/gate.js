// Shows the unlock screen after the free uses of a tool. Everything stays in this browser.
import { countUse, readToken, tokenFrom, FREE_USES, PRICE, FREE_TOOLS } from '/assets/gate-core.js';
const slug = /\/tools\/([^/]+)\//.exec(location.pathname)?.[1], PAY = 'https://razorpay.me/@asrservicesprivatelimited', MAIL = 'asrservices7@gmail.com';
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
function wall(name, n) {
  const msg = el('p', { className: 'msg', role: 'status' }), inp = el('input', { placeholder: 'Paste your unlock link', autocomplete: 'off' });
  const box = el('div', { className: 'gatebox', role: 'dialog', ariaModal: 'true', ariaLabelledby: 'gate-h' },
    el('h2', { id: 'gate-h', textContent: `You have used ${name} ${n - 1} times for free` }),
    el('p', { textContent: `Unlock every Srijan Hub tool for 1 year for ₹${PRICE}. One payment; it does not renew by itself.` }),
    el('ol', {}, el('li', {}, 'Pay ', el('strong', { textContent: `₹${PRICE}` }), ' at ', el('a', { href: PAY, target: '_blank', rel: 'noopener', textContent: 'razorpay.me/@asrservicesprivatelimited' }), '. In the note write "Unlock" and your email.'),
      el('li', {}, `Email the payment ID to ${MAIL}.`), el('li', { textContent: 'We email you an unlock link within a day. Open it on this phone or computer.' })),
    el('a', { className: 'btn', href: PAY, target: '_blank', rel: 'noopener', textContent: `Pay ₹${PRICE}` }),
    el('form', { onsubmit: async (e) => { e.preventDefault(); const r = await readToken(tokenFrom(inp.value), today()); if (r) { put('sh.unlock', tokenFrom(inp.value)); location.reload(); } else { msg.textContent = 'That link is not valid or has ended. Check you copied all of it.'; msg.className = 'msg bad'; } } },
      el('label', {}, 'Already have an unlock link?', inp), el('button', { className: 'quiet', textContent: 'Unlock' }), msg),
    el('p', { className: 'meta' }, 'Marriage biodata stays free. ', el('a', { href: '/', textContent: 'See all tools' }), ' · ', el('a', { href: '/pricing/', textContent: 'Pricing and refunds' })));
  document.body.append(el('div', { className: 'gate' }, box)); document.documentElement.style.overflow = 'hidden'; inp.focus();
}
(async () => {
  if (!slug || slug.startsWith('fun-') || FREE_TOOLS.includes(slug)) return;
  if (await readToken(get('sh.unlock'), today())) return;
  let uses = {}; try { uses = JSON.parse(get('sh.uses')) || {}; } catch {}
  const r = countUse(uses, slug, Date.now()); put('sh.uses', JSON.stringify(r.uses));
  if (r.blocked) wall(document.querySelector('main h1')?.textContent || 'this tool', r.n);
  else if (r.n === FREE_USES) document.querySelector('main')?.prepend(el('p', { className: 'note', textContent: `This is your last free use of this tool. After this, all tools unlock for ₹${PRICE} a year.` }));
})();
