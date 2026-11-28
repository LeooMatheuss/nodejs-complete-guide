// Ponto de entrada da API.
import http from 'node:http';
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';
const server = http.createServer(createApp());
server.headersTimeout = 10_000;
server.requestTimeout = 30_000;

server.listen(port, host, () => console.log(`API de tarefas em http://${host}:${server.address().port}`));
server.on('error', (error) => {
  console.error(error);
  process.exitCode = 1;
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => {
    console.log(`${signal}: encerrando...`);
    server.close(() => console.log('encerrado'));
    server.closeIdleConnections();
  });
}
