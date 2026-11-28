/**
 * Solução 02 — Desligamento gracioso
 *
 * server.close(cb) já para de aceitar conexões e só chama cb quando todas as
 * conexões terminam. O problema são conexões keep-alive ociosas, que ficariam
 * abertas; por isso fechamos as ociosas agora e após cada resposta.
 */
import assert from 'node:assert/strict';
import http from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';

export function createGracefulServer(handler) {
  let active = 0;
  let closing = false;

  const server = http.createServer((req, res) => {
    active++;
    res.on('close', () => {
      active--;
      if (closing) server.closeIdleConnections();
    });
    if (closing) res.setHeader('connection', 'close'); // avisa o cliente
    Promise.resolve(handler(req, res)).catch(() => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
  });

  function shutdown() {
    closing = true;
    return new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
      server.closeIdleConnections();
    });
  }

  return { server, inFlight: () => active, shutdown };
}

const { server, inFlight, shutdown } = createGracefulServer(async (req, res) => {
  await delay(80);
  res.end('feito');
});
await new Promise((r) => server.listen(0, r));
const url = `http://localhost:${server.address().port}`;

const pending = [fetch(url).then((r) => r.text()), fetch(url).then((r) => r.text())];
// Espera as duas requisições chegarem ao servidor (sem depender de um atraso fixo).
for (const start = Date.now(); inFlight() < 2 && Date.now() - start < 2_000; ) await delay(5);
assert.equal(inFlight(), 2);
const closing = shutdown();
assert.deepEqual(await Promise.all(pending), ['feito', 'feito']);
await closing;
assert.equal(server.listening, false);
assert.equal(inFlight(), 0);
console.log('✔ solução 02');
