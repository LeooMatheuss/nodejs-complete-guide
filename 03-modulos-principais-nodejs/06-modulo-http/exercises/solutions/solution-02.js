/**
 * Solução 02 — Cliente resiliente
 */
import assert from 'node:assert/strict';
import http from 'node:http';

const TRANSIENT_STATUS = new Set([502, 503, 504]);

export async function requestJson(url, { retries = 2, timeoutMs = 200 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    let res;
    try {
      res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    } catch (error) {
      lastError = error; // rede ou timeout: transitório → tenta de novo
      continue;
    }
    if (res.ok) return res.json();

    await res.body?.cancel(); // libera a conexão sem ler o corpo
    const error = Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
    if (!TRANSIENT_STATUS.has(res.status)) throw error; // permanente: falha já
    lastError = error;
  }
  throw lastError;
}

const hits = {};
const server = http.createServer((req, res) => {
  hits[req.url] = (hits[req.url] ?? 0) + 1;
  const n = hits[req.url];
  if (req.url === '/flaky' && n < 3) return res.writeHead(503).end();
  if (req.url === '/hang' && n < 2) return;
  if (req.url === '/missing') return res.writeHead(404).end();
  if (req.url === '/down') return res.writeHead(502).end();
  res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ url: req.url, attempt: n }));
});
await new Promise((r) => server.listen(0, r));
const base = `http://localhost:${server.address().port}`;

assert.deepEqual(await requestJson(`${base}/flaky`), { url: '/flaky', attempt: 3 });
assert.deepEqual(await requestJson(`${base}/hang`, { timeoutMs: 100 }), { url: '/hang', attempt: 2 });
await assert.rejects(requestJson(`${base}/missing`), { status: 404 });
assert.equal(hits['/missing'], 1, '4xx não deve ser re-tentado');
await assert.rejects(requestJson(`${base}/down`, { retries: 1 }), { status: 502 });
assert.equal(hits['/down'], 2);
server.close();
server.closeAllConnections();
console.log('✔ solução 02');
