import { post, paidPass, licenseFor } from '../lib/server.js';
export const POST = post(async (b, cfg) => {
  const p = await paidPass(cfg, { linkId: b.linkId, reference: String(b.reference ?? '') });
  return { ...licenseFor(cfg, p), paymentId: p.id };
});
