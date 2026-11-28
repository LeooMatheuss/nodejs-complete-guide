/**
 * Solução 01 — API key e erros padronizados
 *
 * Comparar hashes SHA-256 (sempre 32 bytes) resolve o problema de tamanhos
 * diferentes e não revela, pelo tempo, o tamanho da chave correta.
 * Percorremos TODAS as chaves (sem "break") para manter o tempo constante
 * em relação a qual chave casou.
 */
import assert from 'node:assert/strict';
import express from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';

const sha256 = (value) => createHash('sha256').update(value).digest();
const httpError = (status, code, message) => Object.assign(new Error(message), { status, code });

export function requireApiKey(validKeys) {
  const hashes = validKeys.map(sha256);
  return (req, res, next) => {
    const key = req.get('x-api-key');
    if (!key) return next(httpError(401, 'MISSING_API_KEY', 'cabeçalho x-api-key ausente'));
    const received = sha256(key);
    let match = -1;
    hashes.forEach((hash, index) => {
      if (timingSafeEqual(hash, received)) match = index;
    });
    if (match === -1) return next(httpError(401, 'INVALID_API_KEY', 'API key inválida'));
    req.client = match;
    next();
  };
}

export function errorHandler() {
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, next) => {
    const status = err.status ?? 500;
    const internal = status >= 500;
    res.status(status).json({
      error: { code: internal ? 'INTERNAL' : err.code ?? 'ERROR', message: internal ? 'erro interno' : err.message },
    });
  };
}

const app = express();
app.get('/data', requireApiKey(['chave-alfa-123', 'chave-beta-456']), (req, res) => res.json({ client: req.client }));
app.get('/boom', () => { throw new Error('segredo interno'); });
app.use(errorHandler());
const server = app.listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}`;
const get = async (path, key) => {
  const res = await fetch(base + path, { headers: key ? { 'x-api-key': key } : {} });
  return { status: res.status, body: await res.json() };
};
try {
  assert.deepEqual(await get('/data', 'chave-beta-456'), { status: 200, body: { client: 1 } });
  assert.deepEqual(await get('/data'), { status: 401, body: { error: { code: 'MISSING_API_KEY', message: (await get('/data')).body.error.message } } });
  assert.equal((await get('/data', 'x')).body.error.code, 'INVALID_API_KEY');
  assert.equal((await get('/data', 'chave-alfa-1234')).status, 401);
  const boom = await get('/boom');
  assert.equal(boom.status, 500);
  assert.equal(boom.body.error.code, 'INTERNAL');
  assert.ok(!JSON.stringify(boom.body).includes('segredo'));
  console.log('✔ solução 01');
} finally {
  server.close();
  server.closeAllConnections();
}
