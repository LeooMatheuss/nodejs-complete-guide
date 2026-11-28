// Handlers HTTP de tarefas. Recebem um contexto { req, res, params, url }.
import { readJson } from '../http/body.js';
import { notFound } from '../http/errors.js';
import { sendJson } from '../http/respond.js';
import { validateTask, parseListQuery } from './task-validation.js';

export function registerTaskRoutes(router, { repository }) {
  router.get('/tasks', async ({ res, url }) => {
    const query = parseListQuery(url.searchParams);
    const { items, total } = await repository.list(query);
    const totalPages = Math.max(Math.ceil(total / query.limit), 1);
    sendJson(res, 200, { data: items, meta: { page: query.page, limit: query.limit, total, totalPages } });
  });

  router.post('/tasks', async ({ req, res }) => {
    const data = validateTask(await readJson(req));
    const task = await repository.create(data);
    sendJson(res, 201, task, { location: `/tasks/${task.id}` });
  });

  router.get('/tasks/:id', async ({ res, params }) => {
    const task = await repository.findById(params.id);
    if (!task) throw notFound(`tarefa ${params.id} não encontrada`);
    sendJson(res, 200, task);
  });

  router.patch('/tasks/:id', async ({ req, res, params }) => {
    const changes = validateTask(await readJson(req), { partial: true });
    const task = await repository.update(params.id, changes);
    if (!task) throw notFound(`tarefa ${params.id} não encontrada`);
    sendJson(res, 200, task);
  });

  router.delete('/tasks/:id', async ({ res, params }) => {
    if (!(await repository.delete(params.id))) throw notFound(`tarefa ${params.id} não encontrada`);
    sendJson(res, 204);
  });
}
