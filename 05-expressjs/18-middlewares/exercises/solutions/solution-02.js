/**
 * Solução 02 — Rate limiter token bucket
 *
 * Para cada chave guardamos { tokens, updatedAt }. Na requisição, repomos
 * (tempo decorrido × taxa) limitado à capacidade, e então tentamos consumir.
 * O tempo até a próxima ficha é (1 - tokens) / taxa.
 */
import assert from 'node:assert/strict';
import express from 'express';

export function tokenBucket({ capacity = 10, refillPerSecond = 1, key = (req) => req.ip, now = () => Date.now() } = {}) {
  const buckets = new Map();
  return (req, res, next) => {
    const t = now();
    const id = key(req);
    const bucket = buckets.get(id) ?? { tokens: capacity, updatedAt: t };
    const elapsedSeconds = (t - bucket.updatedAt) / 1000;
    bucket.tokens = Math.min(capacity, bucket.tokens + elapsedSeconds * refillPerSecond);
    bucket.updatedAt = t;
    buckets.set(id, bucket);

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      res.set('x-ratelimit-remaining', String(Math.floor(bucket.tokens)));
      return next();
    }
    const retryAfter = Math.max(1, Math.ceil((1 - bucket.tokens) / refillPerSecond));
    res.set({ 'x-ratelimit-remaining': '0', 'retry-after': String(retryAfter) });
    res.status(429).json({ error: 'rate limited' });
  };
}

let clock = 0;
const app = express();
app.use(tokenBucket({ capacity: 3, refillPerSecond: 0.5, key: (req) => req.get('x-client') ?? 'anon', now: () => clock }));
app.get('/', (req, res) => res.json({ ok: true }));
const server = app.listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}`;
const hit = async (client = 'a') => {
  const res = await fetch(base, { headers: { 'x-client': client } });
  await res.text();
  return { status: res.status, remaining: res.headers.get('x-ratelimit-remaining'), retry: res.headers.get('retry-after') };
};
try {
  assert.deepEqual(await hit(), { status: 200, remaining: '2', retry: null });
  await hit();
  await hit();
  const blocked = await hit();
  assert.equal(blocked.status, 429);
  assert.equal(blocked.retry, '2');
  assert.equal((await hit('b')).status, 200);
  clock += 2000;
  assert.deepEqual(await hit(), { status: 200, remaining: '0', retry: null });
  assert.equal((await hit()).status, 429);
  clock += 60_000;
  assert.equal((await hit()).remaining, '2');
  console.log('✔ solução 02');
} finally {
  server.close();
  server.closeAllConnections();
}
