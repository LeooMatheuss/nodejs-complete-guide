// Ponto de entrada: cria o servidor, configura timeouts e desligamento gracioso.
import http from 'node:http';
import { loadConfig } from './config.js';
import { createHandler } from './app.js';

const config = loadConfig();
const logger = config.logRequests ? console : { info() {}, error: console.error };

const server = http.createServer(createHandler({ publicDir: config.publicDir, logger }));
server.headersTimeout = 10_000; // proteção contra clientes lentos (Slowloris)
server.requestTimeout = 30_000;
server.keepAliveTimeout = 5_000;

server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `porta ${config.port} já está em uso` : error);
  process.exitCode = 1;
});

server.listen(config.port, config.host, () => {
  const { address, port } = server.address();
  console.log(`servidor ouvindo em http://${address}:${port} (arquivos de ${config.publicDir})`);
});

function shutdown(signal) {
  console.log(`${signal} recebido, encerrando...`);
  const force = setTimeout(() => process.exit(1), 10_000).unref();
  server.close(() => {
    clearTimeout(force);
    console.log('servidor encerrado');
  });
  server.closeIdleConnections();
}
process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));
