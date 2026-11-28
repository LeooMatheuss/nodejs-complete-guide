/**
 * Integrador — Express: API de notas multiusuário      Nível 4 (desafio real)
 *
 * Enunciado: Implemente `createNotesApp({ tokens })`, onde `tokens` mapeia
 *   token → userId (ex.: { 'tok-ana': 'ana' }). Rotas em /notes:
 *   - GET    /notes?page=&limit=   notas do usuário autenticado, mais recentes primeiro
 *                                  → { data, meta: { page, limit, total } }
 *   - POST   /notes                { title, body?, tags? } → 201 + Location
 *   - GET    /notes/:id            → 200 | 404
 *   - PATCH  /notes/:id            → 200 | 404 | 422
 *   - DELETE /notes/:id            → 204 | 404
 *
 * Objetivo: Integrar Router, autenticação, autorização por dono, validação,
 *   paginação e erros centralizados.
 *
 * Requisitos:
 *   - Todas as rotas exigem Authorization: Bearer <token> (401 caso contrário).
 *   - Nota de OUTRO usuário → 404 (não revele que ela existe).
 *   - Validação: title string 1–100 (após trim); body string ≤ 1000;
 *     tags array de até 5 strings; campos extras rejeitados → 422 { error: { code: 'VALIDATION', details } }.
 *   - Erros: { error: { code, message } } com códigos UNAUTHENTICATED,
 *     NOT_FOUND, VALIDATION, INVALID_JSON.
 *   - limit padrão 10, máximo 50.
 *
 * Restrições:
 *   - Somente Express e módulos nativos.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: isolamento entre usuários, status e formato de erros.
 */
import assert from 'node:assert/strict';
import express, { Router } from 'express';
import { randomUUID } from 'node:crypto';

export function createNotesApp({ tokens }) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const server = createNotesApp({ tokens: { 'tok-ana': 'ana', 'tok-bia': 'bia' } }).listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}/notes`;
const call = async (method, path, { token = 'tok-ana', body } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: { ...(token && { authorization: `Bearer ${token}` }), ...(body !== undefined && { 'content-type': 'application/json' }) },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, location: res.headers.get('location'), body: text ? JSON.parse(text) : null };
};
try {
  assert.equal((await call('GET', '', { token: null })).body.error.code, 'UNAUTHENTICATED');
  assert.equal((await call('GET', '', { token: 'falso' })).status, 401);

  const created = await call('POST', '', { body: { title: '  Ideias  ', tags: ['node'] } });
  assert.equal(created.status, 201);
  assert.equal(created.body.title, 'Ideias');
  assert.equal(created.location, `/notes/${created.body.id}`);
  for (let i = 1; i <= 12; i++) await call('POST', '', { body: { title: `Nota ${i}` } });

  const page = await call('GET', '?limit=5&page=1');
  assert.deepEqual(page.body.meta, { page: 1, limit: 5, total: 13 });
  assert.equal(page.body.data[0].title, 'Nota 12');

  const other = await call('GET', `/${created.body.id}`, { token: 'tok-bia' });
  assert.equal(other.status, 404, 'bia não pode ver nota de ana');
  assert.equal((await call('GET', '', { token: 'tok-bia' })).body.meta.total, 0);
  assert.equal((await call('DELETE', `/${created.body.id}`, { token: 'tok-bia' })).status, 404);

  const invalid = await call('PATCH', `/${created.body.id}`, { body: { title: '', admin: true, tags: ['a', 'b', 'c', 'd', 'e', 'f'] } });
  assert.equal(invalid.status, 422);
  assert.equal(invalid.body.error.code, 'VALIDATION');
  assert.equal(invalid.body.error.details.length, 3);
  assert.equal((await call('POST', '', { body: '{ruim' })).body.error.code, 'INVALID_JSON');

  assert.equal((await call('PATCH', `/${created.body.id}`, { body: { body: 'texto' } })).body.body, 'texto');
  assert.equal((await call('DELETE', `/${created.body.id}`)).status, 204);
  assert.equal((await call('GET', `/${created.body.id}`)).status, 404);
  assert.equal((await call('GET', '?limit=999')).body.meta.limit, 50);
  console.log('✔ integrador de Express concluído');
} finally {
  server.close();
  server.closeAllConnections();
}
