/**
 * Exemplo 03 (avançado) — Concorrência real: I/O lento × CPU bloqueante.
 *
 * Rotas:
 *   /io      espera 200ms de "I/O" (timer assíncrono)
 *   /cpu     ocupa a CPU por 200ms (laço síncrono)
 *   /fast    responde na hora
 *   /report  trabalho cancelável de 300ms
 *
 * Experimento: disparar /io (ou /cpu) e logo depois /fast. Medimos quanto o
 * /fast demora em cada caso.
 *
 * Por que dois processos? Se cliente e servidor rodassem no MESMO processo,
 * o laço de CPU bloquearia também o cliente, e a medição ficaria enganosa.
 * Por isso o servidor roda num processo filho (child_process.fork) e o
 * processo principal atua como cliente.
 */
import http from 'node:http';
import { fork } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout } from 'node:timers/promises';

function busyWait(ms) {
  const end = performance.now() + ms;
  while (performance.now() < end); // bloqueia a única thread JavaScript
}

function startServer() {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (url.pathname === '/io') {
      await setTimeout(200); // libera o Event Loop enquanto espera
      return res.end('io ok');
    }
    if (url.pathname === '/cpu') {
      busyWait(200); // NINGUÉM mais é atendido durante esses 200ms
      return res.end('cpu ok');
    }
    if (url.pathname === '/report') {
      const controller = new AbortController();
      res.on('close', () => {
        if (!res.writableFinished) controller.abort();
      });
      try {
        await setTimeout(300, null, { signal: controller.signal });
        return res.end('relatório pronto');
      } catch {
        console.log('  [servidor] cliente desistiu do /report; trabalho cancelado');
        return;
      }
    }
    res.end('fast ok');
  });

  // Informa a porta ao processo pai pelo canal IPC criado por fork().
  server.listen(0, () => process.send({ port: server.address().port }));
  process.on('disconnect', () => {
    server.close();
    server.closeAllConnections();
  });
}

async function runClient() {
  const child = fork(import.meta.filename, ['--server-process']);
  const [{ port }] = await once(child, 'message');
  const base = `http://localhost:${port}`;
  const timed = async (path) => {
    const t = performance.now();
    await (await fetch(base + path)).text();
    return performance.now() - t;
  };

  for (const slow of ['/io', '/cpu']) {
    const slowRequest = timed(slow);
    await setTimeout(20); // garante que a requisição lenta chegou primeiro
    const fastMs = await timed('/fast');
    await slowRequest;
    console.log(`com ${slow.padEnd(4)} em andamento, /fast levou ${fastMs.toFixed(0).padStart(3)}ms`);
  }

  // Cliente desiste após 50ms → o servidor deve cancelar o trabalho.
  await fetch(`${base}/report`, { signal: AbortSignal.timeout(50) }).catch((e) => console.log(`  [cliente] ${e.name}`));
  await setTimeout(100);
  child.disconnect(); // encerra o IPC → o filho fecha o servidor e termina
  await once(child, 'exit');
}

if (process.argv.includes('--server-process')) startServer();
else await runClient();
