/**
 * Exercício 02 — Rate limiter token bucket           Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `tokenBucket({ capacity, refillPerSecond, key, now })`
 *   que devolve um middleware Express:
 *   - cada chave (padrão: req.ip) começa com `capacity` fichas;
 *   - cada requisição consome 1 ficha; fichas são repostas continuamente à
 *     taxa `refillPerSecond` (frações permitidas), sem passar de `capacity`;
 *   - sem ficha disponível → 429 com cabeçalho Retry-After (segundos,
 *     arredondado para cima, ≥ 1) e corpo { error: 'rate limited' };
 *   - sempre enviar X-RateLimit-Remaining (inteiro, fichas restantes).
 *
 * Objetivo: Implementar um algoritmo de rate limiting que suaviza picos
 *   (diferente da janela fixa da aula).
 *
 * Requisitos:
 *   - `now` (função em ms) injetável para testes determinísticos.
 *   - Chaves independentes entre si.
 *
 * Restrições:
 *   - Sem timers por chave; calcule a reposição no momento da requisição.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: reposição correta, cabeçalhos, isolamento por chave.
 */
import assert from 'node:assert/strict';
import express from 'express';

export function tokenBucket({ capacity = 10, refillPerSecond = 1, key = (req) => req.ip, now = () => Date.now() } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
  assert.equal(blocked.retry, '2'); // 1 ficha a 0,5/s → 2 s
  assert.equal((await hit('b')).status, 200); // outra chave, balde cheio
  clock += 2000; // repõe 1 ficha
  assert.deepEqual(await hit(), { status: 200, remaining: '0', retry: null });
  assert.equal((await hit()).status, 429);
  clock += 60_000; // muito tempo depois: balde cheio, nunca acima da capacidade
  assert.equal((await hit()).remaining, '2');
  console.log('✔ exercício 02 concluído');
} finally {
  server.close();
  server.closeAllConnections();
}
