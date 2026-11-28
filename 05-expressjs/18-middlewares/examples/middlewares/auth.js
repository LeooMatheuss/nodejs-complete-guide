// Autenticação por token assinado (HMAC-SHA256) e autorização por papel.
// Formato simplificado e DIDÁTICO: base64url(payload).base64url(assinatura).
// Em produção, use JWT com uma biblioteca mantida (ex.: `jose`).
import { createHmac, timingSafeEqual } from 'node:crypto';
import { AppError } from './errors.js';

const sign = (data, secret) => createHmac('sha256', secret).update(data).digest('base64url');

export function issueToken({ sub, role }, secret, { ttlSeconds = 900, now = Date.now() } = {}) {
  const payload = Buffer.from(JSON.stringify({ sub, role, exp: Math.floor(now / 1000) + ttlSeconds })).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyToken(token, secret, { now = Date.now() } = {}) {
  const [payload, signature] = String(token).split('.');
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload, secret));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof data.exp === 'number' && data.exp * 1000 > now ? data : null;
  } catch {
    return null;
  }
}

/** Exige `Authorization: Bearer <token>` válido; popula req.user. */
export function authenticate({ secret }) {
  return (req, res, next) => {
    const header = req.get('authorization') ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) return next(new AppError(401, 'UNAUTHENTICATED', 'token ausente'));
    const payload = verifyToken(token, secret);
    if (!payload) return next(new AppError(401, 'UNAUTHENTICATED', 'token inválido ou expirado'));
    req.user = { id: payload.sub, role: payload.role };
    next();
  };
}

/** Exige que req.user tenha um dos papéis informados (use DEPOIS de authenticate). */
export const requireRole =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user?.role) ? next() : next(new AppError(403, 'FORBIDDEN', 'permissão insuficiente'));
