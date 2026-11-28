/**
 * Solução 01 — Router de tarefas
 */
import assert from 'node:assert/strict';
import express, { Router } from 'express';

export function createTasksRouter() {
  const router = Router();
  const tasks = new Map();
  let nextId = 1;

  router.param('id', (req, res, next, id) => {
    const task = tasks.get(Number(id));
    if (!task) return res.status(404).json({ error: `tarefa ${id} não encontrada` });
    req.task = task;
    next();
  });

  router.get('/', (req, res) => {
    let list = [...tasks.values()];
    if (req.query.done === 'true' || req.query.done === 'false') list = list.filter((t) => t.done === (req.query.done === 'true'));
    res.json(list);
  });

  router.post('/', (req, res) => {
    const title = req.body?.title;
    if (typeof title !== 'string' || title.trim() === '') return res.status(422).json({ error: 'title é obrigatório' });
    const task = { id: nextId++, title: title.trim(), done: false };
    tasks.set(task.id, task);
    res.status(201).location(`${req.baseUrl}/${task.id}`).json(task);
  });

  router.get('/:id', (req, res) => res.json(req.task));

  router.patch('/:id', (req, res) => {
    const { title, done } = req.body ?? {};
    if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) return res.status(422).json({ error: 'title inválido' });
    if (done !== undefined && typeof done !== 'boolean') return res.status(422).json({ error: 'done deve ser boolean' });
    if (title !== undefined) req.task.title = title.trim();
    if (done !== undefined) req.task.done = done;
    res.json(req.task);
  });

  router.delete('/:id', (req, res) => {
    tasks.delete(req.task.id);
    res.sendStatus(204);
  });

  return router;
}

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
  console.log('✔ solução 01');
} finally {
  server.close();
  server.closeAllConnections();
}
