// Cabeçalhos de segurança, CORS e rate limiting — implementações DIDÁTICAS.
// Em produção: helmet, cors e express-rate-limit (com store compartilhado).
import { AppError } from './errors.js';

/** Subconjunto dos cabeçalhos que o helmet aplica por padrão. */
export function securityHeaders() {
  return (req, res, next) => {
    res.set({
      'content-security-policy': "default-src 'self'; frame-ancestors 'none'; object-src 'none'",
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'no-referrer',
      'cross-origin-opener-policy': 'same-origin',
      'cross-origin-resource-policy': 'same-origin',
      // HSTS só faz sentido sob HTTPS: força o navegador a usar HTTPS por 180 dias.
      ...(req.secure && { 'strict-transport-security': 'max-age=15552000; includeSubDomains' }),
    });
    res.removeHeader('x-powered-by');
    next();
  };
}

/** CORS com lista de origens permitidas e suporte a preflight. */
export function cors({ origins = [], methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], headers = ['content-type', 'authorization'], credentials = false, maxAge = 600 } = {}) {
  const allowed = new Set(origins);
  return (req, res, next) => {
    const origin = req.get('origin');
    res.vary('Origin'); // caches precisam saber que a resposta varia por origem
    if (!origin) return next(); // não é uma requisição cross-origin de navegador
    if (!allowed.has(origin)) {
      // Sem cabeçalhos CORS: o NAVEGADOR bloqueará a leitura da resposta.
      return req.method === 'OPTIONS' ? res.sendStatus(204) : next();
    }
    res.set('access-control-allow-origin', origin);
    if (credentials) res.set('access-control-allow-credentials', 'true');
    if (req.method === 'OPTIONS' && req.get('access-control-request-method')) {
      res.set({
        'access-control-allow-methods': methods.join(', '),
        'access-control-allow-headers': headers.join(', '),
        'access-control-max-age': String(maxAge),
      });
      return res.sendStatus(204); // preflight respondido aqui
    }
    next();
  };
}

/**
 * Rate limit de janela fixa em memória (por chave, padrão: IP).
 * Limitações: uma instância apenas; picos na virada da janela. Para várias
 * réplicas, use um store compartilhado; para suavizar picos, janela deslizante
 * ou token bucket.
 */
export function rateLimit({ windowMs = 60_000, limit = 100, key = (req) => req.ip, now = () => Date.now() } = {}) {
  const hits = new Map(); // chave → { count, resetAt }
  const sweeper = setInterval(() => {
    const t = now();
    for (const [k, v] of hits) if (v.resetAt <= t) hits.delete(k);
  }, windowMs);
  sweeper.unref();

  return (req, res, next) => {
    const t = now();
    const id = key(req);
    let entry = hits.get(id);
    if (!entry || entry.resetAt <= t) {
      entry = { count: 0, resetAt: t + windowMs };
      hits.set(id, entry);
    }
    entry.count++;
    const remaining = Math.max(limit - entry.count, 0);
    const resetSeconds = Math.ceil((entry.resetAt - t) / 1000);
    // Se um limitador mais rígido (registrado antes) já informou um "remaining"
    // menor, mantemos o dele: o cliente deve ver o limite que vai atingir primeiro.
    const previous = Number(res.get('ratelimit-remaining') ?? Infinity);
    if (remaining <= previous) {
      res.set({ 'ratelimit-limit': String(limit), 'ratelimit-remaining': String(remaining), 'ratelimit-reset': String(resetSeconds) });
    }
    if (entry.count > limit) {
      res.set('retry-after', String(resetSeconds));
      return next(new AppError(429, 'RATE_LIMITED', 'muitas requisições; tente novamente mais tarde'));
    }
    next();
  };
}
