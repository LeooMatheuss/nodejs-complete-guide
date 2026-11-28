// Rotas de tarefas: só tradução HTTP ⇄ serviço. Sem regras de negócio aqui.
import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { parseCreateTask, parseUpdateTask, parseTaskId, parseListQuery } from '../validation/task-schemas.js';

export function taskRoutes({ service, requireAuth }) {
  const router = Router();

  router.get('/', validate('query', parseListQuery), async (req, res) => {
    res.json(await service.list(req.valid.query));
  });

  router.post('/', requireAuth, validate('body', parseCreateTask), async (req, res) => {
    const task = await service.create(req.valid.body);
    res.status(201).location(`${req.baseUrl}/${task.id}`).json(task);
  });

  router.get('/:id', validate('params', parseTaskId), async (req, res) => {
    res.json(await service.get(req.valid.params.id));
  });

  router.patch('/:id', requireAuth, validate('params', parseTaskId), validate('body', parseUpdateTask), async (req, res) => {
    res.json(await service.update(req.valid.params.id, req.valid.body));
  });

  router.delete('/:id', requireAuth, validate('params', parseTaskId), async (req, res) => {
    await service.remove(req.valid.params.id);
    res.sendStatus(204);
  });

  return router;
}
