// Cabeçalhos de segurança, CORS e rate limiting (implementações enxutas).
// Em produção, considere helmet, cors e express-rate-limit (com store compartilhado).
import { AppError } from './errors.js';

export function securityHeaders() {
  return (req, res, next) => {
    res.set({
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'no-referrer',
      'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
      'cross-origin-resource-policy': 'same-origin',
    });
    next();
  };
}

export function cors({ origins }) {
  const allowed = new Set(origins);
  return (req, res, next) => {
    const origin = req.get('origin');
    res.vary('Origin');
    if (!origin || !allowed.has(origin)) return req.method === 'OPTIONS' && origin ? res.sendStatus(204) : next();
    res.set({ 'access-control-allow-origin': origin, 'access-control-expose-headers': 'location, x-request-id' });
    if (req.method === 'OPTIONS') {
      res.set({
        'access-control-allow-methods': 'GET, POST, PATCH, DELETE',
        'access-control-allow-headers': 'content-type, authorization, x-request-id',
        'access-control-max-age': '600',
      });
      return res.sendStatus(204);
    }
    next();
  };
}

export function rateLimit({ limit, windowMs = 60_000, now = () => Date.now() }) {
  const hits = new Map();
  setInterval(() => {
    const t = now();
    for (const [key, entry] of hits) if (entry.resetAt <= t) hits.delete(key);
  }, windowMs).unref();

  return (req, res, next) => {
    const t = now();
    let entry = hits.get(req.ip);
    if (!entry || entry.resetAt <= t) hits.set(req.ip, (entry = { count: 0, resetAt: t + windowMs }));
    entry.count++;
    const reset = Math.ceil((entry.resetAt - t) / 1000);
    res.set({ 'ratelimit-limit': String(limit), 'ratelimit-remaining': String(Math.max(limit - entry.count, 0)), 'ratelimit-reset': String(reset) });
    if (entry.count > limit) {
      res.set('retry-after', String(reset));
      return next(new AppError(429, 'RATE_LIMITED', 'muitas requisições'));
    }
    next();
  };
}
