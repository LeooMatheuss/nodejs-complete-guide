/**
 * Exercício 02 — Calculadora HTTP                   Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `createCalculatorApp()` com:
 *   GET /calc/:op?a=<n>&b=<n>   op ∈ add | sub | mul | div
 *   → 200 { op, a, b, result }
 *
 * Objetivo: Validar entradas de params/query e centralizar erros.
 *
 * Requisitos:
 *   - a e b obrigatórios e numéricos (finitos) → senão 400 { error }.
 *   - op desconhecida → 404 { error }.
 *   - div por zero → 422 { error: 'divisão por zero' }.
 *   - Lance erros com `status` nos handlers e trate-os em UM middleware de
 *     erro (não responda erros diretamente nas rotas).
 *   - Erros sem status → 500 { error: 'erro interno' }.
 *
 * Restrições:
 *   - Sem bibliotecas de validação.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: tratamento centralizado; status corretos.
 */
import assert from 'node:assert/strict';
import express from 'express';

export function createCalculatorApp() {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const server = createCalculatorApp().listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}`;
const get = async (path) => {
  const res = await fetch(base + path);
  return { status: res.status, body: await res.json() };
};
try {
  assert.deepEqual(await get('/calc/add?a=2&b=3'), { status: 200, body: { op: 'add', a: 2, b: 3, result: 5 } });
  assert.deepEqual((await get('/calc/div?a=7&b=2')).body.result, 3.5);
  assert.equal((await get('/calc/mul?a=-1.5&b=4')).body.result, -6);
  assert.equal((await get('/calc/add?a=2')).status, 400);
  assert.equal((await get('/calc/add?a=x&b=1')).status, 400);
  assert.equal((await get('/calc/add?a=&b=1')).status, 400);
  assert.equal((await get('/calc/pow?a=2&b=3')).status, 404);
  assert.deepEqual(await get('/calc/div?a=1&b=0'), { status: 422, body: { error: 'divisão por zero' } });
  console.log('✔ exercício 02 concluído');
} finally {
  server.close();
  server.closeAllConnections();
}
