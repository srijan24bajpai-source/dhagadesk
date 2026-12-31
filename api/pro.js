import { post, paidPass, PRODUCT, Problem } from '../lib/server.js';
import { read } from '../lib/license.js';
import { features } from '../lib/pro/index.js';
export const POST = post(async (b, cfg) => {
  const feature = features.get(String(b.feature));
  if (!feature) throw new Problem(404, 'That feature does not exist.');
  const pass = read(b.license, cfg.license);
  if (!pass || pass.product !== PRODUCT.id || pass.test === cfg.live) throw new Problem(402, 'A current Srijan Hub Pro pass is needed for this.');
  await paidPass(cfg, { linkId: pass.link, expectedProductId: PRODUCT.id }); // refunded passes stop working
  return feature(b.input && typeof b.input === 'object' ? b.input : {});
});
