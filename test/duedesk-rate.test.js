import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { interest, DEFAULT_BANK_RATE, BANK_RATE_AS_OF } from '../src/tools/duedesk/calc.js';
const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
test('default bank rate is the 4 December 2026 rate', () => {
  assert.equal(DEFAULT_BANK_RATE, 6.25); assert.equal(BANK_RATE_AS_OF, '4 December 2026');
  assert.equal(interest({ amount: 100000, due: '2026-12-04', asOf: '2027-01-04' }).interest, 1562.5);
});
test('pages say one rate is used for days before the change too', () => {
  for (const f of ['tools/duedesk/index.html', 'pages/late-payment-guide.html']) assert.match(read(f), /rose from 5\.75% to 6\.25% on 4 December 2026[^<]*estimate may be higher/, f);
});
test('saved invoices show which bank rate they use', () => { assert.match(read('tools/duedesk/app.js'), /at bank rate \$\{/); });
