/**
 * Exercício 01 — Router de tarefas                   Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `createTasksRouter()` (um express.Router) montado em
 *   /tasks, com armazenamento em memória:
 *   - GET    /          → 200 [tarefas]  (filtro opcional ?done=true|false)
 *   - POST   /          → 201 tarefa criada + cabeçalho Location
 *                         corpo { title } (string não vazia) → id numérico
 *                         sequencial, done=false
 *   - GET    /:id       → 200 | 404
 *   - PATCH  /:id       → 200 (aceita title e/ou done boolean) | 404 | 422
 *   - DELETE /:id       → 204 | 404
 *
 * Objetivo: Aplicar a semântica REST com Router e router.param.
 *
 * Requisitos:
 *   - Dados inválidos → 422 { error }.
 *   - Use router.param('id') para carregar a tarefa.
 *   - Location: /tasks/<id> (use req.baseUrl).
 *
 * Restrições:
 *   - Sem bibliotecas além do Express.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: status, cabeçalhos e validação.
 */
import assert from 'node:assert/strict';
import express, { Router } from 'express';

export function createTasksRouter() {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const app = express();
app.use(express.json());
app.use('/tasks', createTasksRouter());
const server = app.listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}/tasks`;
const call = async (method, path = '', body) => {
  const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const text = await res.text();
  return { status: res.status, location: res.headers.get('location'), body: text ? JSON.parse(text) : null };
};
try {
  let r = await call('POST', '', { title: 'Estudar streams' });
  assert.equal(r.status, 201);
  assert.equal(r.location, '/tasks/1');
  assert.deepEqual(r.body, { id: 1, title: 'Estudar streams', done: false });
  await call('POST', '', { title: 'Revisar Express' });
  assert.equal((await call('POST', '', { title: '   ' })).status, 422);
  assert.equal((await call('PATCH', '/1', { done: true })).body.done, true);
  assert.equal((await call('PATCH', '/1', { done: 'sim' })).status, 422);
  assert.deepEqual((await call('GET', '?done=true')).body.map((t) => t.id), [1]);
  assert.deepEqual((await call('GET', '?done=false')).body.map((t) => t.id), [2]);
  assert.equal((await call('GET', '')).body.length, 2);
  assert.equal((await call('DELETE', '/2')).status, 204);
  assert.equal((await call('GET', '/2')).status, 404);
  assert.equal((await call('DELETE', '/99')).status, 404);
  console.log('✔ exercício 01 concluído');
} finally {
  server.close();
  server.closeAllConnections();
}
