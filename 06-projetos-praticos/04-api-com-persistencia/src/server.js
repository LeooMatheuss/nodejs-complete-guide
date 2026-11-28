// Ponto de entrada: carrega config, sobe o servidor e trata sinais.
import { loadConfig } from './config.js';
import { createApp } from './app.js';
import { MemoryTaskRepository } from './repositories/memory-task-repository.js';
import { JsonFileTaskRepository } from './repositories/json-file-task-repository.js';

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error(error.message, '\nDica: copie .env.example para .env.');
  process.exit(1);
}

const repository =
  config.repository === 'memory' ? new MemoryTaskRepository() : await JsonFileTaskRepository.open(config.dataFile);

const server = createApp({ config, repository }).listen(config.port, config.host, () => {
  console.log(`API em http://${config.host}:${server.address().port}/api/v1/tasks (armazenamento: ${config.repository})`);
});
server.headersTimeout = 10_000;
server.requestTimeout = 30_000;

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => {
    console.log(`${signal}: encerrando...`);
    const force = setTimeout(() => process.exit(1), 10_000).unref();
    server.close(async () => {
      await repository.close?.(); // garante que gravações pendentes terminem
      clearTimeout(force);
    });
    server.closeIdleConnections();
  });
}
