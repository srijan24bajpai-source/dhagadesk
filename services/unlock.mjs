// Makes a 1-year unlock link after a ₹49 payment is checked in Razorpay. Usage: node services/unlock.mjs buyer@email.com [months]
// The private key stays on this Mac (~/keystores/srijanhub/unlock-key.pem). Never commit or share it.
import { readFileSync } from 'node:fs'; import { createPrivateKey, sign } from 'node:crypto'; import { homedir } from 'node:os';
const email = String(process.argv[2] || '').trim(), months = Number(process.argv[3] || 12);
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !(months >= 1 && months <= 24)) { console.error('Usage: node services/unlock.mjs buyer@email.com [months 1-24]'); process.exit(1); }
const [u, dom] = email.split('@'), masked = u.slice(0, 2) + '***@' + dom, d = new Date(Date.now() + 5.5 * 3600e3); d.setUTCMonth(d.getUTCMonth() + months);
const b = (x) => Buffer.from(x).toString('base64url'), payload = b(JSON.stringify({ v: 1, e: masked, x: d.toISOString().slice(0, 10) }));
const sig = sign('sha256', Buffer.from(payload), { key: createPrivateKey(readFileSync(`${homedir()}/keystores/srijanhub/unlock-key.pem`)), dsaEncoding: 'ieee-p1363' }).toString('base64url');
console.log(`https://srijanhub.vercel.app/unlock/#${payload}.${sig}`);
console.log(`Valid until ${d.toISOString().slice(0, 10)} for ${masked}. Email it to the buyer from asrservices7@gmail.com.`);
