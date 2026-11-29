import { dueDate, interest, inr } from '../src/tools/duedesk/calc.js';
const clean = (v, n, name) => { const s = String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim(); if (!s) throw new RangeError(`Enter ${name}`); return s.slice(0, n); };
export function notice(d) {
  const seller = clean(d.seller, 120, 'your name'), client = clean(d.client, 120, 'the client name'), invoice = clean(d.invoice, 60, 'the invoice number'), udyam = clean(d.udyam, 40, 'your Udyam number');
  const due = dueDate(d.accepted, d.agreedDays), r = interest({ amount: d.amount, due, asOf: d.asOf, bankRate: d.bankRate });
  if (!r.daysLate) throw new RangeError('This invoice is not overdue yet');
  return `Date: ${d.asOf}

To: ${client}

Subject: Demand for payment of invoice ${invoice} under the Micro, Small and Medium Enterprises Development Act, 2006

I am ${seller}, registered as an enterprise under Udyam number ${udyam}.

1. Goods or services under invoice ${invoice} were accepted on ${d.accepted}. The invoice amount is ${inr(d.amount)}.
2. Under section 15 of the Act, payment was due by ${due}. It is ${r.daysLate} days overdue.
3. Section 16 provides for compound interest with monthly rests at three times the bank rate notified by the Reserve Bank of India. Using a bank rate of ${Number(d.bankRate)}%, the annual rate is ${r.annualRate}%.

Amount outstanding          ${inr(d.amount)}
Interest to ${d.asOf}      ${inr(r.interest)}
Total claimed               ${inr(r.total)}

Please pay the total within 15 days of this notice. Interest continues to run until payment. If it is not paid, I may refer the dispute to the Micro and Small Enterprises Facilitation Council under section 18 of the Act.

${seller}`;
}
