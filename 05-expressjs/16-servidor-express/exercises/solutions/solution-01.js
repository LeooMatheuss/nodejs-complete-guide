/**
 * Solução 01 — Primeira aplicação
 */
import assert from 'node:assert/strict';
import express from 'express';

export function createApp({ now = () => new Date() } = {}) {
  const app = express();
  app.disable('x-powered-by');

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  app.get('/time', (req, res) => {
    const date = now();
    const unix = Math.floor(date.getTime() / 1000);
    const { format } = req.query;
    if (format === undefined) return res.json({ iso: date.toISOString(), unix });
    if (format === 'unix') return res.json({ unix });
    res.status(400).json({ error: `format inválido: ${format}` });
  });

  app.use((req, res) => res.status(404).json({ error: 'not found', path: req.originalUrl }));
  return app;
}

const fixed = new Date('2026-01-02T03:04:05Z');
const app = createApp({ now: () => fixed });
const server = app.listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}`;
try {
  let res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.deepEqual(await res.json(), { status: 'ok' });
  assert.deepEqual(await (await fetch(`${base}/time`)).json(), { iso: '2026-01-02T03:04:05.000Z', unix: 1767323045 });
  assert.deepEqual(await (await fetch(`${base}/time?format=unix`)).json(), { unix: 1767323045 });
  res = await fetch(`${base}/time?format=xml`);
  assert.equal(res.status, 400);
  res = await fetch(`${base}/nada?x=1`);
  assert.equal(res.status, 404);
  assert.deepEqual(await res.json(), { error: 'not found', path: '/nada?x=1' });
  console.log('✔ solução 01');
} finally {
  server.close();
  server.closeAllConnections();
}
