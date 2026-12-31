import { post, paidPass, PRODUCT, Problem } from '../lib/server.js';
import { read } from '../lib/license.js';
import { statement } from '../lib/statement.js';
export const POST = post(async (b, cfg) => {
  const pass = read(b.license, cfg.license);
  if (!pass || pass.product !== PRODUCT.id || pass.test === cfg.live) throw new Problem(402, 'A current Srijan Hub Pro pass is needed for this statement.');
  await paidPass(cfg, { linkId: pass.link, expectedProductId: PRODUCT.id }); // refunded passes stop working
  return { csv: statement(b) };
});
