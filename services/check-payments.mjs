// Usage: node services/check-payments.mjs <payments.csv> [--paise]
// Export the CSV from Razorpay: Razorpay.me Link (or Transactions > Payments) > Download. Nothing is sent anywhere.
import { readFileSync } from 'node:fs'; import { parseCsv, check } from './check.js';
const file = process.argv[2]; if (!file) { console.error('Give the CSV file from Razorpay'); process.exit(1); }
const prices = JSON.parse(readFileSync(new URL('./prices.json', import.meta.url), 'utf8'));
const out = check(parseCsv(readFileSync(file, 'utf8')), prices, { paise: process.argv.includes('--paise') });
for (const r of out) console.log(`${r.verdict.padEnd(15)} ${r.id}  ₹${r.amount}  ${r.email || '-'}  note: ${r.note || '-'}\n                ${r.action}`);
const n = (v) => out.filter((r) => r.verdict === v).length;
console.log(`\n${out.length} payments: ${n('OK')} ready to deliver, ${out.length - n('OK')} need a look.`);
