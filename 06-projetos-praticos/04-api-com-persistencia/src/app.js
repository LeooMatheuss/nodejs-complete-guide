// Composição da aplicação Express (sem listen → testável).
import express from 'express';
import { requestContext } from './middlewares/request-context.js';
import { securityHeaders, cors, rateLimit } from './middlewares/security.js';
import { requireApiKey } from './middlewares/auth.js';
import { errorHandler, notFoundHandler } from './middlewares/errors.js';
import { taskRoutes } from './routes/task-routes.js';
import { TaskService } from './services/task-service.js';
import { MemoryTaskRepository } from './repositories/memory-task-repository.js';

export function createApp({ config, repository = new MemoryTaskRepository(), logger = console, now } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.set('query parser', 'simple');

  app.use(requestContext({ logger }));
  app.use(securityHeaders());
  app.use(cors({ origins: config.corsOrigins }));
  app.use(rateLimit({ limit: config.rateLimitPerMinute }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', async (req, res) => {
    const storage = (await repository.health?.()) ?? { ok: true };
    res.status(storage.ok ? 200 : 503).json({ status: storage.ok ? 'ok' : 'degraded', storage });
  });

  const service = new TaskService({ repository, now });
  app.use('/api/v1/tasks', taskRoutes({ service, requireAuth: requireApiKey(config.apiKeys) }));

  app.use(notFoundHandler);
  app.use(errorHandler({ logger }));
  return app;
}
