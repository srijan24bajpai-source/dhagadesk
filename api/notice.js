import { post, paidPass, PRODUCT, Problem } from '../lib/server.js';
import { read } from '../lib/license.js';
import { notice } from '../lib/notice.js';
export const POST = post(async (b, cfg) => {
  const pass = read(b.license, cfg.license);
  if (!pass || pass.product !== PRODUCT.id || pass.test === cfg.live) throw new Problem(402, 'A current Srijan Hub Pro pass is needed for this notice.');
  await paidPass(cfg, { linkId: pass.link, expectedProductId: PRODUCT.id }); // refunded passes stop working
  return { text: notice(b) };
});
