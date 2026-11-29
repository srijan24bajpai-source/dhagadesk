import { post, paidPass, licenseFor, samePayer, Problem } from '../lib/server.js';
export const POST = post(async (b, cfg) => {
  const p = await paidPass(cfg, { paymentId: String(b.paymentId || '').trim() });
  if (!samePayer(p, b.payer ?? b.email)) throw new Problem(402, 'That email or phone does not match the payment.');
  return { ...licenseFor(cfg, p), paymentId: p.id };
});
