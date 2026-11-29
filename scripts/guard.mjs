// Unattended builds may change only these paths. Payment, licence, deploy and policy code needs the owner.
import { execFileSync } from 'node:child_process';
const base = process.argv[2]; if (!base) throw new Error('Give the base commit');
const ok = [/^src\/tools\/[a-z0-9-]+\/[a-z0-9.-]+\.(js|html)$/, /^src\/catalog\.json$/, /^src\/pages\/[a-z0-9-]+-guide\.html$/, /^lib\/pro\/[a-z0-9-]+\.js$/, /^test\/tool-[a-z0-9-]+\.test\.js$/, /^loop\/LOG\.md$/, /^loop\/marketing\/[a-z0-9-]+\.md$/];
const lines = execFileSync('git', ['diff', '--name-status', '--no-renames', `${base}...HEAD`], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
const bad = lines.filter((l) => { const [s, f] = l.split('\t'); return s === 'D' || !ok.some((r) => r.test(f)) || /^src\/tools\/duedesk\//.test(f); });
// New code may not reach other servers, read secrets or run text as code.
const added = execFileSync('git', ['diff', '-U0', `${base}...HEAD`, '--', 'src', 'lib'], { encoding: 'utf8' }).split('\n').filter((l) => /^\+[^+]/.test(l));
const risky = added.filter((l) => /https?:\/\/(?!dhagadesk\.vercel\.app|wa\.me|[a-z.]+\.gov\.in|www\.rbi\.org\.in)|\beval\b|new Function|innerHTML|insertAdjacentHTML|document\.write|process\.|node:|\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon|import\(|kk\.pass|localStorage\.clear|<iframe|<script(?! type="module" src="\/)/.test(l));
if (bad.length || risky.length) { console.error('Needs the owner:\n' + [...bad, ...risky].join('\n')); process.exit(1); }
console.log('Allowed:', lines.length, 'files');
