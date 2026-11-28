// Handler principal: roteia /health, /api/time e arquivos estáticos.
// Não chama listen: quem decide porta e ciclo de vida é server.js (ou os testes).
import { randomUUID } from 'node:crypto';
import { serveStatic } from './static.js';

const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'self'",
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body) });
  res.end(body);
}

export function createHandler({ publicDir, logger = console, startedAt = Date.now() }) {
  return async function handler(req, res) {
    const requestId = randomUUID();
    const start = performance.now();
    res.setHeader('x-request-id', requestId);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) res.setHeader(name, value);
    res.on('finish', () => {
      logger.info?.(`${req.method} ${req.url} ${res.statusCode} ${(performance.now() - start).toFixed(1)}ms id=${requestId}`);
    });

    try {
      const { pathname } = new URL(req.url, 'http://localhost');

      if (pathname === '/health') {
        if (req.method !== 'GET') return sendJson(res, 405, { error: 'method not allowed' });
        return sendJson(res, 200, { status: 'ok', uptimeSeconds: Math.round((Date.now() - startedAt) / 1000) });
      }

      if (pathname === '/api/time') {
        if (req.method !== 'GET') return sendJson(res, 405, { error: 'method not allowed' });
        const now = new Date();
        return sendJson(res, 200, { iso: now.toISOString(), unix: Math.floor(now.getTime() / 1000) });
      }

      if (req.method === 'GET' || req.method === 'HEAD') {
        if (await serveStatic(req, res, { root: publicDir, pathname })) return;
        return sendJson(res, 404, { error: 'not found', path: pathname });
      }

      res.setHeader('allow', 'GET, HEAD');
      return sendJson(res, 405, { error: 'method not allowed' });
    } catch (error) {
      logger.error?.(`erro na requisição ${requestId}:`, error);
      if (!res.headersSent) sendJson(res, 500, { error: 'internal error', requestId });
      else res.destroy();
    }
  };
}
