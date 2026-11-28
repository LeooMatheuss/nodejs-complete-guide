/**
 * Solução — Integrador de Express
 *
 * Decisão de segurança: responder 404 (e não 403) para notas de outros
 * usuários evita revelar quais ids existem (enumeração de recursos).
 */
import assert from 'node:assert/strict';
import express, { Router } from 'express';
import { randomUUID } from 'node:crypto';

const fail = (status, code, message, details) => Object.assign(new Error(message), { status, code, details });
const FIELDS = new Set(['title', 'body', 'tags']);

function validateNote(input, { partial }) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw fail(422, 'VALIDATION', 'dados inválidos', ['corpo deve ser objeto']);
  const details = [];
  for (const key of Object.keys(input)) if (!FIELDS.has(key)) details.push(`${key}: não permitido`);
  if (!partial || 'title' in input) {
    if (typeof input.title !== 'string' || input.title.trim().length < 1 || input.title.trim().length > 100) details.push('title: 1 a 100 caracteres');
  }
  if ('body' in input && (typeof input.body !== 'string' || input.body.length > 1000)) details.push('body: texto até 1000 caracteres');
  if ('tags' in input && (!Array.isArray(input.tags) || input.tags.length > 5 || !input.tags.every((t) => typeof t === 'string'))) {
    details.push('tags: até 5 textos');
  }
  if (details.length) throw fail(422, 'VALIDATION', 'dados inválidos', details);
  const clean = {};
  if ('title' in input) clean.title = input.title.trim();
  if ('body' in input) clean.body = input.body;
  if ('tags' in input) clean.tags = [...input.tags];
  return clean;
}

export function createNotesApp({ tokens }) {
  const notes = new Map();
  let sequence = 0;
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '20kb' }));

  const authenticate = (req, res, next) => {
    const [scheme, token] = (req.get('authorization') ?? '').split(' ');
    const userId = scheme === 'Bearer' && Object.hasOwn(tokens, token) ? tokens[token] : null;
    if (!userId) return next(fail(401, 'UNAUTHENTICATED', 'token ausente ou inválido'));
    req.userId = userId;
    next();
  };

  const router = Router();
  router.use(authenticate);

  router.param('id', (req, res, next, id) => {
    const note = notes.get(id);
    if (!note || note.ownerId !== req.userId) return next(fail(404, 'NOT_FOUND', 'nota não encontrada'));
    req.note = note;
    next();
  });

  router.get('/', (req, res) => {
    const int = (v, d) => (/^\d+$/.test(v ?? '') && Number(v) > 0 ? Number(v) : d);
    const page = int(req.query.page, 1);
    const limit = Math.min(int(req.query.limit, 10), 50);
    const mine = [...notes.values()].filter((n) => n.ownerId === req.userId).sort((a, b) => b.seq - a.seq);
    res.json({ data: mine.slice((page - 1) * limit, page * limit).map(({ seq, ...n }) => n), meta: { page, limit, total: mine.length } });
  });

  router.post('/', (req, res) => {
    const data = validateNote(req.body, { partial: false });
    const now = new Date().toISOString();
    const note = { id: randomUUID(), ownerId: req.userId, body: '', tags: [], ...data, createdAt: now, updatedAt: now, seq: ++sequence };
    notes.set(note.id, note);
    const { seq, ...publicNote } = note;
    res.status(201).location(`${req.baseUrl}/${note.id}`).json(publicNote);
  });

  router.get('/:id', (req, res) => {
    const { seq, ...note } = req.note;
    res.json(note);
  });

  router.patch('/:id', (req, res) => {
    Object.assign(req.note, validateNote(req.body, { partial: true }), { updatedAt: new Date().toISOString() });
    const { seq, ...note } = req.note;
    res.json(note);
  });

  router.delete('/:id', (req, res) => {
    notes.delete(req.note.id);
    res.sendStatus(204);
  });

  app.use('/notes', router);
  app.use((req, res, next) => next(fail(404, 'NOT_FOUND', 'rota não encontrada')));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') err = fail(400, 'INVALID_JSON', 'JSON malformado');
    const status = err.status ?? 500;
    res.status(status).json({
      error: { code: status >= 500 ? 'INTERNAL' : err.code, message: status >= 500 ? 'erro interno' : err.message, ...(err.details && { details: err.details }) },
    });
  });
  return app;
}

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
  console.log('✔ solução do integrador de Express');
} finally {
  server.close();
  server.closeAllConnections();
}
