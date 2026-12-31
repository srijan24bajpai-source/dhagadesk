import { config, json, verifyWebhookSignature } from '../lib/server.js';

export async function POST(request) {
  const cfg = config();
  if (!cfg.webhookSecret) return json({ error: 'Webhook secret not configured.' }, 503);
  const raw = await request.text();
  if (raw.length > 100000) return json({ error: 'That request is too large.' }, 413);
  const sig = request.headers.get('x-razorpay-signature');
  if (!verifyWebhookSignature(raw, sig, cfg.webhookSecret)) return json({ error: 'Invalid webhook signature.' }, 401);
  let body;
  try { body = JSON.parse(raw || '{}'); } catch { return json({ error: 'Invalid JSON.' }, 400); }
  return json({ ok: true, event: String(body?.event || 'unknown') });
}
