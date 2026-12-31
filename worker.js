import * as config from './api/config.js'; import * as order from './api/order.js'; import * as verify from './api/verify.js';
import * as restore from './api/restore.js'; import * as notice from './api/notice.js'; import * as pro from './api/pro.js'; import * as statement from './api/statement.js'; import * as webhook from './api/webhook.js';
const routes = new Map(Object.entries({ config, order, verify, restore, notice, statement, pro, webhook }));
const plain = (error, status) => Response.json({ error }, { status });
export default {
  async fetch(request, env) {
    const m = /^\/api\/([a-z]+)\/?$/.exec(new URL(request.url).pathname);
    if (!m) return new URL(request.url).pathname.startsWith('/api/') ? plain('Not found', 404) : env.ASSETS.fetch(request);
    const route = routes.get(m[1]); if (!route) return plain('Not found', 404);
    const method = request.method === 'GET' ? route.GET : request.method === 'POST' ? route.POST : null;
    return method ? method(request) : plain('Method not allowed', 405);
  },
};
