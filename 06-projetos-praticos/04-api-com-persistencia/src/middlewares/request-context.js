// Request id + log estruturado por requisição.
import { randomUUID } from 'node:crypto';

export function requestContext({ logger = console } = {}) {
  return (req, res, next) => {
    const incoming = req.get('x-request-id');
    req.id = incoming && /^[\w-]{1,64}$/.test(incoming) ? incoming : randomUUID();
    res.set('x-request-id', req.id);
    const start = performance.now();
    res.on('finish', () => {
      logger.info?.(JSON.stringify({ id: req.id, method: req.method, path: req.originalUrl, status: res.statusCode, ms: Math.round(performance.now() - start) }));
    });
    next();
  };
}
