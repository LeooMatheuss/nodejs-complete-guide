// Testes de integração: sobem o handler em uma porta aleatória e usam fetch.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { createHandler } from '../src/app.js';
import { resolveSafePath } from '../src/static.js';
import { loadConfig } from '../src/config.js';

const publicDir = path.join(import.meta.dirname, '..', 'public');
let server;
let base;

before(async () => {
  server = http.createServer(createHandler({ publicDir, logger: {} }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  server.closeAllConnections();
});

test('GET /health responde 200 com status ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
  assert.ok(res.headers.get('x-request-id'));
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});

test('GET /api/time devolve ISO e unix coerentes', async () => {
  const { iso, unix } = await (await fetch(`${base}/api/time`)).json();
  assert.equal(Math.floor(new Date(iso).getTime() / 1000), unix);
});

test('serve index.html em / com content-type e ETag', async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.match(await res.text(), /Servidor HTTP com módulos nativos/);
  const etag = res.headers.get('etag');
  const cached = await fetch(`${base}/`, { headers: { 'if-none-match': etag } });
  assert.equal(cached.status, 304);
});

test('HEAD devolve cabeçalhos sem corpo', async () => {
  const res = await fetch(`${base}/styles.css`, { method: 'HEAD' });
  assert.equal(res.status, 200);
  assert.equal(await res.text(), '');
  assert.ok(Number(res.headers.get('content-length')) > 0);
});

test('404 para arquivo inexistente e 405 para POST', async () => {
  assert.equal((await fetch(`${base}/nao-existe.txt`)).status, 404);
  const res = await fetch(`${base}/`, { method: 'POST' });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('allow'), 'GET, HEAD');
});

test('bloqueia path traversal com barra codificada', async () => {
  const res = await fetch(`${base}/..%2f..%2fpackage.json`);
  assert.equal(res.status, 403);
});

test('resolveSafePath só aceita caminhos dentro da raiz', () => {
  assert.ok(resolveSafePath(publicDir, '/styles.css').endsWith('styles.css'));
  assert.equal(resolveSafePath(publicDir, '/../package.json'), null);
  assert.equal(resolveSafePath(publicDir, '/%E0%A4%A'), null);
  assert.equal(resolveSafePath(publicDir, '/a%00b'), null);
});

test('loadConfig valida a porta', () => {
  assert.equal(loadConfig({ PORT: '8080' }).port, 8080);
  assert.throws(() => loadConfig({ PORT: 'abc' }));
});
