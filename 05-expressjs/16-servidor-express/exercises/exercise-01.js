/**
 * Exercício 01 — Primeira aplicação                  Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `createApp({ now = () => new Date() })` que devolve
 *   uma aplicação Express com:
 *   - GET /health → 200 { status: 'ok' }
 *   - GET /time   → 200 { iso, unix } usando a função `now` injetada
 *   - GET /time?format=unix → 200 { unix }
 *   - qualquer outra rota → 404 { error: 'not found', path }
 *
 * Objetivo: Estruturar uma app testável (sem listen) com injeção de dependência.
 *
 * Requisitos:
 *   - Sem cabeçalho x-powered-by.
 *   - unix em segundos (inteiro).
 *   - format inválido → 400 { error }.
 *
 * Restrições:
 *   - Não chame app.listen dentro de createApp.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: respostas exatas, testabilidade.
 */
import assert from 'node:assert/strict';
import express from 'express';

export function createApp({ now = () => new Date() } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
  console.log('✔ exercício 01 concluído');
} finally {
  server.close();
  server.closeAllConnections();
}
