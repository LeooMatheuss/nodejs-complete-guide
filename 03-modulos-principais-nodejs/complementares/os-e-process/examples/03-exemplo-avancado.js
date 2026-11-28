/**
 * Exemplo 03 (avançado) — Desligamento gracioso com SIGTERM.
 *
 * Fluxo da demonstração:
 *   1. Sobe um servidor HTTP cuja rota demora 300ms.
 *   2. Inicia uma requisição.
 *   3. Envia SIGTERM ao próprio processo no meio da requisição.
 *   4. O servidor para de aceitar novas conexões, conclui a requisição e sai com 0.
 *
 * Em produção, quem envia o SIGTERM é o Docker/Kubernetes/systemd (ou Ctrl+C → SIGINT).
 * Observação: no Windows não existem sinais POSIX. process.kill(pid, 'SIGTERM')
 * encerra o processo imediatamente, sem executar handlers. Por isso, nessa
 * plataforma a demonstração dispara o evento com process.emit() — o mesmo
 * handler roda, mas nenhum sinal real é enviado. Ctrl+C (SIGINT) funciona.
 */
import http from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';

const server = http.createServer(async (req, res) => {
  await delay(300); // trabalho em andamento
  res.end('concluído');
});

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[servidor] ${signal} recebido: parando de aceitar conexões…`);

  const force = setTimeout(() => {
    console.error('[servidor] prazo esgotado; forçando saída');
    process.exit(1);
  }, 5_000).unref();

  server.close(() => {
    clearTimeout(force);
    console.log('[servidor] todas as conexões encerradas; saindo com código 0');
    process.exitCode = 0;
  });
  server.closeIdleConnections();
}
process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));

server.listen(0, async () => {
  const url = `http://localhost:${server.address().port}`;
  console.log('[servidor] ouvindo em', url);

  const pending = fetch(url, { headers: { connection: 'close' } }).then((r) => r.text());
  await delay(50);
  if (process.platform === 'win32') process.emit('SIGTERM', 'SIGTERM'); // ver observação no topo
  else process.kill(process.pid, 'SIGTERM'); // simula o orquestrador

  console.log('[cliente ] resposta durante o desligamento:', await pending);
  await fetch(url).catch((e) => console.log('[cliente ] nova requisição recusada:', e.cause?.code ?? e.message));
});
