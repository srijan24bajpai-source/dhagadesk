import { randomBytes } from 'node:crypto';
import { post, rzp, PRODUCT } from '../lib/server.js';
// The buyer pays on Razorpay's own page, so card details never touch this site.
export const POST = post(async (_b, cfg, request) => {
  const reference = randomBytes(18).toString('hex');
  const l = await rzp(cfg, '/payment_links/', { amount: PRODUCT.amount, currency: PRODUCT.currency, description: PRODUCT.name, reference_id: reference, notes: { product: PRODUCT.id }, callback_url: `${new URL(request.url).origin}/pricing/`, callback_method: 'get' });
  return { linkId: l.id, reference, url: l.short_url };
});
