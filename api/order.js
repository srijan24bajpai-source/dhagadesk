import { randomBytes } from 'node:crypto';
import { post, rzp, PRODUCT, PRODUCTS, Problem } from '../lib/server.js';
// The buyer pays on Razorpay's own page, so card details never touch this site.
export const POST = post(async (b, cfg, request) => {
  const id = String(b.product || PRODUCT.id);
  const prod = PRODUCTS[id];
  if (!prod) throw new Problem(400, 'Unknown plan.');
  const returnPath = b.returnTo === '/business/' ? '/business/' : '/pricing/';
  const shop = String(b.shop || '').trim().slice(0, 80);
  const notes = shop ? { product: prod.id, shop } : { product: prod.id };
  const reference = randomBytes(18).toString('hex');
  const l = await rzp(cfg, '/payment_links/', { amount: prod.amount, currency: prod.currency, description: prod.name, reference_id: reference, notes, callback_url: `${new URL(request.url).origin}${returnPath}`, callback_method: 'get' });
  return { linkId: l.id, reference, url: l.short_url, product: prod.id };
});
