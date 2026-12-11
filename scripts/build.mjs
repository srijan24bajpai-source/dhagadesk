import { readFileSync as R, writeFileSync as W, mkdirSync as M, rmSync, cpSync, readdirSync } from 'node:fs';
import { DEFAULT_BANK_RATE as rate, BANK_RATE_AS_OF } from '../src/tools/duedesk/calc.js';
import { site as sampleSite } from '../services/make.mjs';
const android = process.argv.includes('--android'), out = android ? 'android/app/src/main/assets/www' : 'dist';
const OWNER = 'ASR Services Private Limited'; // the business name shown everywhere; never a person's name
const EMAIL = 'asrservices7@gmail.com'; // public contact address, approved by the owner
const isFun = (slug) => String(slug).startsWith('fun-'), HUB = 'https://srijanhub.vercel.app', FUN = 'https://srijanfun.vercel.app'; // fun tools live on their own address
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const cat = JSON.parse(R('src/catalog.json', 'utf8'));
const GROUPS = [['forms', 'Exam and form filling'], ['letters', 'Letters and documents'], ['money', 'Business and payments'], ['study', 'Study and AI'], ['more', 'More tools']];
for (const t of cat) if (t.group && !GROUPS.some(([id]) => id === t.group)) throw Error('Unknown group ' + t.group);
const card = (t) => `<article class="tool"><div><h3>${esc(t.name)}</h3><p>${esc(t.line)}</p><p class="meta">${esc(t.for)}${android ? '' : t.pro ? `. Free, with a Pro option: ${esc(t.pro)}` : '. Free'}</p></div><a class="btn" href="/tools/${t.slug}/">Open ${esc(t.name)}</a></article>`;
const vars = { RATE: rate, RATEDATE: BANK_RATE_AS_OF, ANNUAL: rate * 3,
  OWNER: esc(OWNER), BUSINESS: `Srijan Hub is run by ${esc(OWNER)}.`,
  CONTACT: `Email <a href="mailto:${EMAIL}">${EMAIL}</a>.`,
  TOOLS: GROUPS.map(([id, title]) => { const list = cat.filter((t) => !isFun(t.slug) && (t.group ?? 'more') === id); return list.length ? `<h2 class="group">${title}</h2>${id === 'forms' ? '<p><a href="/exam-form-kit/">Filling an exam form? Start with the Exam form kit</a></p>' : ''}<div>${list.map(card).join('')}</div>` : ''; }).join(''),
  FUNTOOLS: cat.filter((t) => isFun(t.slug)).map(card).join('') };
vars.PROLIST = cat.filter((t) => t.pro).map((t) => `<li>${esc(t.name)}: ${esc(t.pro)}</li>`).join('');
vars.GUIDES = android ? '' : '<section><h2>Guides</h2><ul><li><a href="/photo-size-kb-guide/">How to resize a photo to 20 to 50 KB</a></li><li><a href="/upi-qr-guide/">How to make a UPI QR with an amount</a></li><li><a href="/quotation-gst-guide/">What to put in a quotation with GST</a></li><li><a href="/late-payment-guide/">Late payment interest for small businesses</a></li></ul></section>';
const SITE = 'https://srijanhub.vercel.app', urls = [];
const fonts = android ? '' : '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700&family=Mukta:wght@400;600&display=swap">';
function page(src, dest) {
  let b = R(src, 'utf8'); const t = /<!--title:(.*?)-->/.exec(b)[1], d = /<!--desc:(.*?)-->/.exec(b)[1];
  b = b.replace(/<!--(title|desc):.*?-->/g, '').replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in vars)) throw Error('Unknown ' + k); return vars[k]; });
  // Google Play does not allow outside payments for digital features, so the app has no Pro screens.
  if (android) b = b.replace(/<section id="noticeBox"[\s\S]*?<\/section>/, '').replace(' The one exception is Pro documents, which our server prepares and does not store.', '');
  const path = dest.slice(out.length).replace(/index\.html$/, ''), fun = !android && (path === '/fun/' || path.startsWith('/tools/fun-'));
  const full = t.startsWith('Srijan') ? t : `${t}, ${fun ? 'Srijan Fun' : 'Srijan Hub'}`;
  if (!path.includes('404') && !fun) urls.push(path);
  const seo = android ? '' : `<link rel="canonical" href="${fun ? FUN : SITE}${path}"><meta property="og:type" content="website"><meta property="og:title" content="${full}"><meta property="og:description" content="${d}"><meta property="og:image" content="${SITE}/assets/og.png"><meta name="twitter:card" content="summary_large_image"><link rel="apple-touch-icon" href="/assets/touch.png"><meta property="og:site_name" content="${fun ? 'Srijan Fun' : 'Srijan Hub'}"><meta property="og:url" content="${fun ? FUN : SITE}${path}">${/^\/tools\//.test(path) ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebApplication', name: t, description: d, url: (fun ? FUN : SITE) + path, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: 'en-IN' })}</script>` : ''}`;
  const nav = android ? '' : fun ? `<a href="${HUB}/contact/">Contact</a>` : '<a href="/business/">For business</a><a href="/pricing/">Pricing</a><a href="/contact/">Contact</a>';
  const at = fun ? HUB : '', foot = android ? '' : ['about', 'contact', ...(fun ? [] : ['pricing']), 'privacy', 'terms', ...(fun ? [] : ['refunds'])].map((x) => `<a href="${at}/${x}/">${x[0].toUpperCase()}${x.slice(1)}</a>`).join('') + (fun ? `<a href="${HUB}/">Practical tools: Srijan Hub</a>` : '');
  const brand = fun ? 'Srijan Fun' : 'Srijan Hub', home = fun ? '/fun/' : '/';
  const slug = /\/tools\/([^/]+)\//.exec(path)?.[1];
  if (slug && !android && !fun) b += '<script type="module" src="/assets/gate.js"></script>';
  if (slug && !android) b += `<section><button class="quiet" id="share">Share this tool</button></section><script type="module">const b=document.getElementById('share'),d={title:document.title,url:location.origin+location.pathname};b.onclick=async()=>{try{if(navigator.share)await navigator.share(d);else location.href='https://wa.me/?text='+encodeURIComponent(d.title+' '+d.url)}catch{}}</script>`;
  M(dest.replace(/\/[^/]*$/, ''), { recursive: true });
  W(dest, `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${full}</title><meta name="description" content="${d}">${seo}<meta name="theme-color" content="#a3123a"><link rel="icon" href="/assets/icon.svg">${android ? '' : '<link rel="manifest" href="/manifest.webmanifest">'}${fonts}<link rel="stylesheet" href="/assets/style.css"></head><body><header class="wrap top"><a class="brand" href="${home}">${brand}</a><nav><a href="${home}#tools">${fun ? 'Activities' : 'Tools'}</a>${nav}</nav></header><main class="wrap">${b}</main><footer><div class="wrap">${foot}<p>A product of ${OWNER}. Estimates and draft text, not legal advice. Not a government website.</p></div></footer></body></html>`);
}
rmSync(out, { recursive: true, force: true }); cpSync('src/assets', `${out}/assets`, { recursive: true });
for (const f of readdirSync('src/pages')) { if (android && f !== 'index.html' && f !== 'exam-form-kit.html') continue; const n = f.slice(0, -5); page(`src/pages/${f}`, n === 'index' || n === '404' ? `${out}/${n}.html` : `${out}/${n}/index.html`); }
for (const t of cat) { if (android && isFun(t.slug)) continue; cpSync(`src/tools/${t.slug}`, `${out}/tools/${t.slug}`, { recursive: true }); page(`src/tools/${t.slug}/index.html`, `${out}/tools/${t.slug}/index.html`);
  if (android) rmSync(`${out}/tools/${t.slug}/pro.js`, { force: true }); }
if (android) { rmSync(`${out}/assets/pay.js`); rmSync(`${out}/assets/gate.js`); rmSync(`${out}/assets/gate-core.js`); rmSync(`${out}/assets/og.png`); rmSync(`${out}/assets/touch.png`); rmSync(`${out}/assets/pricing.js`); } else W(`${out}/manifest.webmanifest`, JSON.stringify({ name: 'Srijan Hub', short_name: 'Srijan Hub', start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#a3123a', icons: [{ src: '/assets/icon.svg', sizes: 'any', type: 'image/svg+xml' }] }));
if (!android) { W(`${out}/ca43ad0b40d51e83360cf6992bf07534.txt`, 'ca43ad0b40d51e83360cf6992bf07534'); W(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>`); W(`${out}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`); }
if (!android) W(`${out}/_headers`, '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n');
if (!android) for (const n of ['salon', 'coaching']) { M(`${out}/samples/${n}`, { recursive: true }); W(`${out}/samples/${n}/index.html`, sampleSite(JSON.parse(R(`services/clients/sample-${n}.json`, 'utf8')))); } // sample customer pages for /business/; marked noindex
console.log('built', out);
