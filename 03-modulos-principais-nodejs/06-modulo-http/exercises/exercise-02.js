/**
 * Exercício 02 — Cliente resiliente                 Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `requestJson(url, { retries = 2, timeoutMs = 200 })`
 *   usando fetch, que:
 *   - aplica timeout por TENTATIVA;
 *   - refaz a requisição apenas em erros transitórios: status 502, 503, 504,
 *     erro de rede ou timeout;
 *   - NÃO refaz em 4xx (erro do cliente) — lança na hora;
 *   - devolve o JSON da primeira resposta 2xx.
 *
 * Objetivo: Diferenciar falhas transitórias de permanentes.
 *
 * Requisitos:
 *   - Erros lançados devem ter `status` (quando houver resposta).
 *   - Total de tentativas = 1 + retries.
 *
 * Restrições:
 *   - Use fetch nativo. Sem bibliotecas.
 *
 * Resultado esperado: os testes passam (um servidor local simula as falhas).
 *
 * Critérios de avaliação: classificação correta de erros, sem retry em 4xx.
 */
import assert from 'node:assert/strict';
import http from 'node:http';

export async function requestJson(url, { retries = 2, timeoutMs = 200 } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const hits = {};
const server = http.createServer((req, res) => {
  hits[req.url] = (hits[req.url] ?? 0) + 1;
  const n = hits[req.url];
  if (req.url === '/flaky' && n < 3) return res.writeHead(503).end();
  if (req.url === '/hang' && n < 2) return; // nunca responde na 1ª tentativa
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
console.log('✔ exercício 02 concluído');
