// Autenticação por API key (Authorization: Bearer <chave>) para operações de escrita.
import { createHash, timingSafeEqual } from 'node:crypto';
import { AppError } from './errors.js';

const sha256 = (value) => createHash('sha256').update(value).digest();

export function requireApiKey(validKeys) {
  const hashes = validKeys.map(sha256);
  return (req, res, next) => {
    const [scheme, key] = (req.get('authorization') ?? '').split(' ');
    if (scheme !== 'Bearer' || !key) {
      res.set('www-authenticate', 'Bearer');
      return next(new AppError(401, 'UNAUTHENTICATED', 'credenciais ausentes'));
    }
    const received = sha256(key);
    let ok = false;
    for (const hash of hashes) ok = timingSafeEqual(hash, received) || ok; // percorre todas
    if (!ok) return next(new AppError(401, 'UNAUTHENTICATED', 'credenciais inválidas'));
    next();
  };
}
