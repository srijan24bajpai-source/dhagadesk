import { config, json, PRODUCT, PRODUCTS } from '../lib/server.js';
export function GET() { const c = config(); return json({ enabled: c.enabled, test: !c.live, keyId: c.enabled ? c.keyId : null, upiId: c.upiId || null, product: PRODUCT, products: PRODUCTS }); }
