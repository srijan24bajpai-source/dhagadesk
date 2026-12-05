// 10-second vertical videos with soft original music, one per Srijan Hub tool.
// Usage: node services/send/tenvids.mjs [slug ...]   Output: loop/marketing/tenvids/<slug>.mp4
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { join, resolve } from 'node:path'; import { tmpdir } from 'node:os';
const SITE = 'https://srijanhub.vercel.app', OUT = resolve('loop/marketing/tenvids'), C = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', d = mkdtempSync(join(tmpdir(), 'tenvid-'));
const HOOK = { duedesk: 'Client paying late?', 'form-photo': 'Photo too big for the form?', 'upi-qr': 'Need a UPI QR with amount?', 'quote-maker': 'Need a GST quotation now?', 'rent-receipt': 'Rent receipts for HRA?', 'photos-to-pdf': 'Many photos, one PDF?', 'photo-prompt': 'AI changed your face?', 'exam-age': 'Are you in the age limit?', attendance: 'Can you miss a class?', biodata: 'Need a marriage biodata?', 'leave-letter': 'Need a leave application?', 'pdf-size': 'PDF over the KB limit?', signature: 'Signature photo looks grey?', 'photo-name-date': 'Name and date on photo?', 'photo-signature': 'Photo and sign in one?', 'pdf-to-jpg': 'Form wants JPG, not PDF?', 'pdf-merge': 'Join PDFs into one?', 'marks-percent': 'What is your percentage?', 'cm-pixel': 'Size given in cm?', resume: 'Fresher? Need a resume?', 'study-planner': 'Board exams coming?', 'salary-slip': 'Salary slips for staff?', 'hr-letters': 'Offer or experience letter?', 'invoice-maker': 'Need a GST invoice?', 'sub-tracker': 'Too many subscriptions?', 'wedding-budget': 'Wedding costs adding up?' };
const BG = ['#a3123a', '#12436d', '#14532d', '#7a3e00', '#3b2a7a', '#0b5d5e', '#8a1c4a', '#1f4e2c'];
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const shot = (url, file, w, h, scale = 1) => execFileSync(C, ['--headless=new', '--hide-scrollbars', `--user-data-dir=${d}/c`, '--virtual-time-budget=7000', `--force-device-scale-factor=${scale}`, `--window-size=${w},${h}`, `--screenshot=${file}`, url], { stdio: 'ignore' });
// Soft original pad: A minor chord with slow swell, gentle echo, fade in and out. No samples, so no copyright.
function music(file, secs = 10) {
  // Very soft: a quiet low pad (C major 7 shape) with a slow breathing swell, plus a faint high shimmer.
  const n = (f, v, r) => `${v}*sin(2*PI*${f}*t)*(0.7+0.3*sin(2*PI*${r}*t))`;
  const expr = [n(130.81, 0.10, 0.12), n(196.00, 0.07, 0.10), n(246.94, 0.05, 0.14), n(329.63, 0.03, 0.09), n(523.25, 0.012, 0.2)].join('+');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `aevalsrc=${expr}:s=44100:d=${secs}`, '-af', `lowpass=f=900,aecho=0.6:0.5:180|360:0.2|0.12,afade=t=in:d=2.5,afade=t=out:st=${secs - 3}:d=3,volume=1.6,alimiter=limit=0.5`, '-ac', '2', '-c:a', 'aac', '-b:a', '128k', file]);
}
const cat = JSON.parse(readFileSync('src/catalog.json', 'utf8')).filter((t) => !t.slug.startsWith('fun-'));
const want = process.argv.slice(2); const css = (bg) => `<meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700&family=Mukta:wght@500;700&display=swap"><style>*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;background:${bg};color:#fff;font:600 52px/1.35 Mukta,sans-serif;padding:150px 96px;position:relative;overflow:hidden}body:before{content:"";position:absolute;inset:40px;border:5px dashed #f5b921}h1{font:700 112px/1.06 "Baloo 2",Mukta;margin-bottom:40px}.ph{position:absolute;left:150px;top:600px;width:780px;height:1180px;overflow:hidden;border-radius:40px;border:16px solid rgba(0,0,0,.35);background:#fff}.ph img{width:100%}.y{color:#f5b921}</style>`;
const audio = join(d, 'pad.m4a'); music(audio);
cat.filter((t, i) => (t.i = i, !want.length || want.includes(t.slug))).forEach((t) => {
  const bg = BG[t.i % BG.length], page = join(d, `${t.slug}-page.png`); shot(`${SITE}/tools/${t.slug}/`, page, 390, 640, 2);
  const img = `data:image/png;base64,${readFileSync(page).toString('base64')}`;
  const slides = [`<div style="padding-top:560px"><h1>${esc(HOOK[t.slug] || t.name)}</h1><p>${esc(t.name)}, free on Srijan Hub</p></div>`, `<h1 style="font-size:60px">${esc(t.line)}</h1><div class=ph><img src="${img}"></div>`, `<div style="padding-top:520px"><h1>Free. Nothing uploaded.</h1><p class=y>srijanhub.vercel.app</p><p>Search: ${esc(t.name)}</p><p style="margin-top:80px;font-size:36px">ASR Services Private Limited</p></div>`];
  const pngs = slides.map((h, k) => { const f = join(d, `${t.slug}-${k}.html`), p = f.replace('.html', '.png'); writeFileSync(f, css(bg) + h); shot(`file://${f}`, p, 1080, 1920); return p; });
  const D = [3, 4.4, 3.2], X = 0.3, a = ['-y', '-loglevel', 'error']; pngs.forEach((p, k) => a.push('-loop', '1', '-t', String(D[k]), '-i', p)); a.push('-i', audio);
  let g = pngs.map((_, k) => `[${k}:v]scale=1080:1920,setsar=1,fps=30,format=yuv420p[v${k}]`).join(';') + `;[v0][v1]xfade=duration=${X}:offset=${D[0] - X}[x1];[x1][v2]xfade=duration=${X}:offset=${D[0] + D[1] - 2 * X}[x2]`;
  execFileSync('ffmpeg', [...a, '-filter_complex', g, '-map', '[x2]', '-map', '3:a', '-shortest', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', '+faststart', join(OUT, `${t.slug}.mp4`)]);
  console.log('made', t.slug);
});
