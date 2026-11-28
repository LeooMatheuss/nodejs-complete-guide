// Testes de integração da API com Express.
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';

const API_KEY = 'chave-de-teste-123';
const config = loadConfig({ API_KEYS: API_KEY, CORS_ORIGINS: 'https://app.exemplo.com', RATE_LIMIT_PER_MINUTE: '1000' });

let server;
let base;
before(async () => {
  let t = Date.UTC(2026, 0, 1);
  server = createApp({ config, logger: {}, now: () => new Date((t += 1000)) }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api/v1/tasks`;
});
after(() => {
  server.close();
  server.closeAllConnections();
});

async function call(method, path = '', { body, auth = true, headers = {} } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body !== undefined && { 'content-type': 'application/json' }),
      ...(auth && { authorization: `Bearer ${API_KEY}` }),
      ...headers,
    },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
}

describe('CRUD e regras de negócio', () => {
  test('cria, consulta, conclui, reabre e remove', async () => {
    const created = await call('POST', '', { body: { title: 'Publicar o guia' } });
    assert.equal(created.status, 201);
    assert.match(created.headers.get('location'), /^\/api\/v1\/tasks\/[0-9a-f-]{36}$/);
    assert.equal(created.body.completedAt, null);

    const id = created.body.id;
    const done = await call('PATCH', `/${id}`, { body: { status: 'done' } });
    assert.ok(done.body.completedAt, 'concluir registra completedAt');
    const reopened = await call('PATCH', `/${id}`, { body: { status: 'doing' } });
    assert.equal(reopened.body.completedAt, null, 'reabrir limpa completedAt');

    assert.equal((await call('GET', `/${id}`, { auth: false })).status, 200);
    assert.equal((await call('DELETE', `/${id}`)).status, 204);
    assert.equal((await call('GET', `/${id}`)).status, 404);
  });

  test('listagem com filtros e paginação', async () => {
    for (const title of ['Alfa', 'Beta', 'Gama']) await call('POST', '', { body: { title: `Tarefa ${title}` } });
    const page = await call('GET', '?sort=title&limit=2&page=1', { auth: false });
    assert.deepEqual(page.body.data.map((t) => t.title), ['Tarefa Alfa', 'Tarefa Beta']);
    assert.equal(page.body.meta.totalPages, 2);
    assert.equal((await call('GET', '?q=gama')).body.meta.total, 1);
    assert.equal((await call('GET', '?limit=abc')).status, 400);
    assert.equal((await call('GET', '?status=todo&status=done')).status, 400);
  });
});

describe('segurança', () => {
  test('escrita exige API key válida; leitura é pública', async () => {
    const noKey = await call('POST', '', { body: { title: 'Sem chave' }, auth: false });
    assert.equal(noKey.status, 401);
    assert.equal(noKey.headers.get('www-authenticate'), 'Bearer');
    const wrong = await call('POST', '', { body: { title: 'Chave errada' }, auth: false, headers: { authorization: 'Bearer outra' } });
    assert.equal(wrong.status, 401);
    assert.equal((await call('GET', '', { auth: false })).status, 200);
  });

  test('CORS apenas para origens configuradas, com preflight', async () => {
    const ok = await call('GET', '', { headers: { origin: 'https://app.exemplo.com' } });
    assert.equal(ok.headers.get('access-control-allow-origin'), 'https://app.exemplo.com');
    const evil = await call('GET', '', { headers: { origin: 'https://evil.example' } });
    assert.equal(evil.headers.get('access-control-allow-origin'), null);
    const preflight = await call('OPTIONS', '', { auth: false, headers: { origin: 'https://app.exemplo.com', 'access-control-request-method': 'PATCH' } });
    assert.equal(preflight.status, 204);
    assert.match(preflight.headers.get('access-control-allow-methods'), /PATCH/);
  });

  test('cabeçalhos de segurança e request id', async () => {
    const res = await call('GET', '', { headers: { 'x-request-id': 'req-abc' } });
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('x-request-id'), 'req-abc');
  });

  test('rate limit responde 429 com Retry-After', async () => {
    const limited = createApp({ config: loadConfig({ API_KEYS: 'k', RATE_LIMIT_PER_MINUTE: '2' }), logger: {} }).listen(0, '127.0.0.1');
    await new Promise((r) => limited.once('listening', r));
    const url = `http://127.0.0.1:${limited.address().port}/health`;
    const statuses = [];
    for (let i = 0; i < 3; i++) statuses.push((await fetch(url)).status);
    const blocked = await fetch(url);
    limited.close();
    limited.closeAllConnections();
    assert.deepEqual(statuses, [200, 200, 429]);
    assert.ok(Number(blocked.headers.get('retry-after')) > 0);
  });
});

describe('erros padronizados', () => {
  test('422, 400, 404 e formato único', async () => {
    const invalid = await call('POST', '', { body: { title: 'ab', priority: 'alta' } });
    assert.equal(invalid.status, 422);
    assert.deepEqual(Object.keys(invalid.body.error).sort(), ['code', 'details', 'message', 'requestId']);
    assert.equal((await call('POST', '', { body: '{ruim' })).body.error.code, 'INVALID_JSON');
    assert.equal((await call('GET', '/nao-e-uuid')).status, 404);
    assert.equal((await call('GET', '/../../nada')).status, 404);
  });

  test('configuração inválida falha rápido', () => {
    assert.throws(() => loadConfig({}), /API_KEYS/);
    assert.throws(() => loadConfig({ API_KEYS: 'k', PORT: 'x' }), /PORT/);
  });
});
