// Makes silent vertical videos from the real live tools. Usage: node scripts/shorts.mjs [name]
import { spawn, execFileSync } from 'node:child_process'; import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path';
const SITE = 'https://srijanhub.vercel.app', OUT = resolve('loop/marketing/videos'), specs = JSON.parse(readFileSync('loop/marketing/shorts.json', 'utf8')), only = process.argv[2];
const dir = mkdtempSync(join(tmpdir(), 'shorts-')), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), port = 9333;
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--user-data-dir=${dir}/p`, `--remote-debugging-port=${port}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
let page; for (let i = 0; i < 40 && !page; i++) { await sleep(300); try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
if (!page) throw new Error('Chrome did not start');
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; }); let id = 0; const wait = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } };
const cdp = (method, params = {}) => new Promise((r, no) => { const n = ++id; wait.set(n, (m) => (m.error ? no(new Error(m.error.message)) : r(m.result))); ws.send(JSON.stringify({ id: n, method, params })); });
const view = (width, height, scale) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: width < 500 });
const go = async (url) => { await cdp('Page.navigate', { url }); await sleep(2500); };
const run = async (expression) => { const r = await cdp('Runtime.evaluate', { expression: `(async()=>{const $=i=>document.getElementById(i);${expression}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'script failed'); return r.result.value; };
const shot = async (file) => writeFileSync(file, Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const css = `<meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@700&family=Mukta:wght@400;600&display=swap"><style>*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;background:#a3123a;color:#fff;overflow:hidden;position:relative}.st{position:absolute;inset:36px;border:6px dashed #f5b921;border-radius:40px}h1{position:absolute;left:90px;right:90px;top:110px;font:700 88px/1.1 "Baloo 2";text-wrap:balance}p{position:absolute;left:90px;right:90px;font:600 48px/1.35 Mukta}.ph{position:absolute;left:150px;top:380px;width:780px;height:1400px;border-radius:44px;border:14px solid #7d0b2a;overflow:hidden;background:#fff}.ph img{width:100%;display:block}</style><div class=st></div>`;
mkdirSync(OUT, { recursive: true }); await cdp('Page.enable');
try {
  for (const v of specs.filter((s) => !only || s.name === only)) {
    await view(375, 680, 2); const frames = []; await go(SITE + v.path); let n = 0;
    for (const s of v.scenes) { if (s.js) await run(s.js); await sleep(700); if (s.check) { const ok = await run(`return Boolean(${s.check})`); if (!ok) throw new Error(`${v.name}: "${s.caption}" is not true on the page`); } const f = join(dir, `${v.name}-${n++}.png`); await shot(f); frames.push([s.caption, f]); }
    const slides = [`<h1 style="top:560px;font-size:124px">${esc(v.hook)}</h1>`, ...frames.map(([c, f]) => `<h1>${esc(c)}</h1><div class=ph><img src="data:image/png;base64,${readFileSync(f).toString('base64')}"></div>`), `<h1 style="top:520px;font-size:120px">${esc(v.end)}</h1><p style="top:1080px">${esc(v.note)}</p><p style="top:1340px;color:#f5b921;font-size:56px">srijanhub.vercel.app</p><p style="top:1440px;font-size:36px">A product of ASR Services Private Limited</p>`];
    const pngs = []; await view(1080, 1920, 1);
    for (const [i, h] of slides.entries()) { const f = join(dir, `${v.name}-s${i}.html`); writeFileSync(f, css + h); await go('file://' + f); const p = f.replace('.html', '.png'); await shot(p); pngs.push(p); }
    const D = 4.2, X = 0.3, args = ['-y', '-loglevel', 'error']; for (const p of pngs) args.push('-loop', '1', '-t', String(D), '-i', p);
    let g = pngs.map((_, i) => `[${i}:v]scale=1080:1920,setsar=1,fps=30,format=yuv420p[v${i}]`).join(';'), last = 'v0'; for (let i = 1; i < pngs.length; i++) { g += `;[${last}][v${i}]xfade=duration=${X}:offset=${(i * (D - X)).toFixed(2)}[x${i}]`; last = `x${i}`; }
    execFileSync('ffmpeg', [...args, '-filter_complex', g, '-map', `[${last}]`, '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(OUT, `${v.name}.mp4`)]);
    console.log('made', v.name, pngs.length, 'slides');
  }
} finally { ws.close(); chrome.kill(); await sleep(800); rmSync(dir, { recursive: true, force: true }); }
