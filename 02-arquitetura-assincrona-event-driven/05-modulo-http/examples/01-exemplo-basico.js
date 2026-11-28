/**
 * Exemplo 01 (básico) — O servidor HTTP é um EventEmitter.
 *
 * Entrada:  duas requisições feitas pelo próprio script com fetch.
 * Saída:    a sequência de eventos emitidos pelo servidor e pelas respostas.
 * Modo manual: node examples/01-exemplo-basico.js --serve  (Ctrl+C para sair)
 */
import http from 'node:http';

const serve = process.argv.includes('--serve');
const server = http.createServer();

// createServer(handler) é só um atalho para server.on('request', handler).
server.on('request', (req, res) => {
  console.log(`[request]    ${req.method} ${req.url}`);
  res.on('finish', () => console.log(`[finish]     resposta ${res.statusCode} entregue`));
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  res.end(`Olá! Você pediu ${req.url}\n`);
});

server.on('connection', (socket) => {
  console.log(`[connection] nova conexão TCP de ${socket.remoteAddress}`);
});

server.on('error', (error) => {
  // Ex.: EADDRINUSE quando a porta já está ocupada.
  console.error('[error]', error.code, error.message);
  process.exitCode = 1;
});

server.on('close', () => console.log('[close]      servidor encerrado'));

// Porta 0 = o SO escolhe uma porta livre (ótimo para testes).
server.listen(serve ? 3000 : 0, async () => {
  const { port } = server.address();
  console.log(`[listening]  http://localhost:${port}`);
  if (serve) return;

  for (const path of ['/', '/produtos?page=2']) {
    const res = await fetch(`http://localhost:${port}${path}`);
    console.log(`[cliente]    recebeu: ${(await res.text()).trim()}`);
  }
  // closeAllConnections encerra conexões keep-alive ociosas do fetch;
  // sem isso, close() esperaria o timeout de keep-alive.
  server.close();
  server.closeAllConnections();
});
