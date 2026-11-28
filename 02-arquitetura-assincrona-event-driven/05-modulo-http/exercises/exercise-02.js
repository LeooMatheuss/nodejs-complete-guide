/**
 * Exercício 02 — Desligamento gracioso            Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `createGracefulServer(handler)` que devolve
 *   { server, inFlight(), shutdown() }:
 *   - inFlight(): número de requisições em andamento.
 *   - shutdown(): para de aceitar conexões, espera as requisições em
 *     andamento terminarem e resolve quando o servidor fechou.
 *
 * Objetivo: Usar eventos de req/res para acompanhar o ciclo de vida.
 *
 * Requisitos:
 *   - Contar a requisição ao receber `request` e descontar em `res` 'close'.
 *   - shutdown() não deve interromper requisições em andamento.
 *   - Conexões keep-alive ociosas devem ser fechadas (closeIdleConnections).
 *
 * Restrições:
 *   - Apenas node:http.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: nenhuma requisição perdida; servidor realmente fecha.
 */
import assert from 'node:assert/strict';
import http from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';

export function createGracefulServer(handler) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
console.log('✔ exercício 02 concluído');
