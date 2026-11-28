// Testes de integração da API REST sem framework.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { InMemoryTaskRepository } from '../src/tasks/task-repository.js';

let server;
let base;
let clock = Date.UTC(2026, 0, 1);

before(async () => {
  const repository = new InMemoryTaskRepository({ now: () => new Date((clock += 1000)) });
  server = http.createServer(createApp({ repository, logger: {} }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  server.closeAllConnections();
});

async function call(method, path, body, headers = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body !== undefined && { 'content-type': 'application/json' }), ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
}

test('fluxo CRUD completo', async () => {
  const created = await call('POST', '/tasks', { title: 'Escrever testes', dueDate: '2026-02-01' });
  assert.equal(created.status, 201);
  assert.equal(created.headers.get('location'), `/tasks/${created.body.id}`);
  assert.equal(created.body.status, 'todo');

  const fetched = await call('GET', `/tasks/${created.body.id}`);
  assert.deepEqual(fetched.body, created.body);

  const patched = await call('PATCH', `/tasks/${created.body.id}`, { status: 'done' });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.status, 'done');
  assert.notEqual(patched.body.updatedAt, created.body.updatedAt);

  assert.equal((await call('DELETE', `/tasks/${created.body.id}`)).status, 204);
  assert.equal((await call('GET', `/tasks/${created.body.id}`)).status, 404);
});

test('validação devolve 422 com detalhes', async () => {
  const res = await call('POST', '/tasks', { title: 'x', status: 'feito', extra: 1 });
  assert.equal(res.status, 422);
  assert.equal(res.body.error.code, 'VALIDATION_FAILED');
  assert.equal(res.body.error.details.length, 3);
});

test('erros de protocolo: JSON malformado, content-type, corpo grande', async () => {
  assert.equal((await call('POST', '/tasks', '{ruim')).status, 400);
  assert.equal((await call('POST', '/tasks', 'texto', { 'content-type': 'text/plain' })).status, 415);
  assert.equal((await call('POST', '/tasks', { title: 'a'.repeat(200_000) })).status, 413);
});

test('listagem com filtro, busca, ordenação e paginação', async () => {
  for (const [title, status] of [['Comprar café', 'todo'], ['Revisar PR', 'doing'], ['Deploy', 'done'], ['Café da equipe', 'todo']]) {
    await call('POST', '/tasks', { title, status });
  }
  const todo = await call('GET', '/tasks?status=todo&sort=title');
  assert.deepEqual(todo.body.data.map((t) => t.title), ['Café da equipe', 'Comprar café']);

  const search = await call('GET', '/tasks?q=café');
  assert.equal(search.body.meta.total, 2);

  const page = await call('GET', '/tasks?limit=3&page=2&sort=createdAt');
  assert.equal(page.body.meta.page, 2);
  assert.equal(page.body.data.length, page.body.meta.total - 3);

  assert.equal((await call('GET', '/tasks?sort=password')).status, 400);
  assert.equal((await call('GET', '/tasks?page=0')).status, 400);
});

test('404 de rota, 405 com Allow e request id', async () => {
  const missing = await call('GET', '/nada');
  assert.equal(missing.status, 404);
  assert.ok(missing.body.error.requestId);
  const notAllowed = await call('PUT', '/tasks/123', { title: 'abc' });
  assert.equal(notAllowed.status, 405);
  assert.equal(notAllowed.headers.get('allow'), 'GET, PATCH, DELETE');
  const withId = await call('GET', '/health', undefined, { 'x-request-id': 'teste-123' });
  assert.equal(withId.headers.get('x-request-id'), 'teste-123');
});
