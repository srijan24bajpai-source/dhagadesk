import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs'; import { join } from 'node:path';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
test('web build: pages, internal links and scripts all resolve', () => {
  execFileSync('node', ['scripts/build.mjs']);
  for (const f of walk('dist')) {
    if (f.endsWith('.js')) execFileSync('node', ['--check', f]);
    if (!f.endsWith('.html')) continue; const h = readFileSync(f, 'utf8'); assert.ok(!h.includes('{{'), f); assert.ok(h.includes('ASR Services Private Limited'), f); assert.ok(!/bajpai/i.test(h), f);
    for (const m of h.matchAll(/(?:href|src)="(\/[^"#]*)/g)) { const u = m[1]; assert.ok(existsSync('dist' + (u.endsWith('/') ? u + 'index.html' : u)), `${f} -> ${u}`); }
  }
});
test('fun tools stay off the practical hub', () => { assert.ok(!/fun-|Secret Santa/i.test(readFileSync('dist/index.html', 'utf8'))); assert.ok(!/\/fun|fun-/.test(readFileSync('dist/sitemap.xml', 'utf8'))); assert.ok(readFileSync('dist/fun/index.html', 'utf8').includes('Secret Santa')); assert.ok(!/href="\/pricing/.test(readFileSync('dist/fun/index.html', 'utf8'))); });
test('old name is gone from the site', () => { for (const f of walk('dist')) if (/\.(html|js|webmanifest|xml|txt)$/.test(f)) assert.ok(!/dhaga/i.test(readFileSync(f, 'utf8')), f); });
test('contact page has an address', () => assert.match(readFileSync('dist/contact/index.html', 'utf8'), /mailto:[^"]+@/));
test('android build has no payment code or Pro references', () => {
  execFileSync('node', ['scripts/build.mjs', '--android']); assert.ok(!existsSync('android/app/src/main/assets/www/tools/fun-secret-santa'));
  for (const f of walk('android/app/src/main/assets/www')) {
    const h = readFileSync(f, 'utf8'); if (f.endsWith('.js')) execFileSync('node', ['--check', f]);
    if (f.endsWith('.html')) assert.ok(!/razorpay|\/pricing\/|\bPro\b|fonts\.googleapis/i.test(h), f);
    if (f.endsWith('.js')) assert.ok(!/razorpay|pay\.js/i.test(h), f);
  }
});
