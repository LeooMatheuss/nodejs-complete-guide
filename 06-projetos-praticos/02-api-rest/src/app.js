// Composição da aplicação: roteador + rotas + tratamento de erros.
import { randomUUID } from 'node:crypto';
import { Router } from './http/router.js';
import { sendError, sendJson } from './http/respond.js';
import { registerTaskRoutes } from './tasks/task-routes.js';
import { InMemoryTaskRepository } from './tasks/task-repository.js';

export function createApp({ repository = new InMemoryTaskRepository(), logger = console } = {}) {
  const router = new Router();
  router.get('/health', ({ res }) => sendJson(res, 200, { status: 'ok' }));
  registerTaskRoutes(router, { repository });

  return async function handler(req, res) {
    const requestId = req.headers['x-request-id']?.slice(0, 64) || randomUUID();
    res.setHeader('x-request-id', requestId);
    res.setHeader('x-content-type-options', 'nosniff');
    try {
      const url = new URL(req.url, 'http://localhost');
      const { handler: route, params } = router.match(req.method, url.pathname);
      await route({ req, res, params, url, requestId });
    } catch (error) {
      if (!error.status || error.status >= 500) logger.error?.(`[${requestId}]`, error);
      if (res.headersSent) return res.destroy();
      sendError(res, error, requestId);
    }
  };
}
