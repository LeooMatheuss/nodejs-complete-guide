/**
 * Exemplo 03 (avançado) — Medindo o bloqueio do Event Loop.
 *
 * Entrada:       nenhuma.
 * Processamento: um "batimento" (setInterval a cada 10 ms) mede o atraso do
 *                loop enquanto executamos (a) trabalho CPU-bound síncrono e
 *                (b) I/O assíncrono. Usamos monitorEventLoopDelay do perf_hooks.
 * Saída:         atraso máximo observado em cada cenário.
 *
 * Lição: o I/O assíncrono não atrasa o loop; o laço síncrono atrasa TUDO.
 */
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

/** Executa `task` enquanto mede o atraso do event loop; devolve o atraso máximo em ms. */
async function measure(label, task) {
  const histogram = monitorEventLoopDelay({ resolution: 5 });
  histogram.enable();
  await sleep(30); // deixa o monitor amostrar o loop ocioso antes da tarefa
  const start = performance.now();
  await task();
  const duration = performance.now() - start;
  await sleep(30); // dá tempo para o histograma registrar o último atraso
  histogram.disable();
  const maxDelayMs = histogram.max / 1e6; // o histograma mede em nanossegundos
  console.log(`${label.padEnd(32)} duração ${duration.toFixed(0).padStart(4)} ms | atraso máx. do loop ${maxDelayMs.toFixed(1).padStart(6)} ms`);
  return maxDelayMs;
}

// (a) CPU-bound: calcula 400 mil hashes SHA-256 de forma síncrona.
function cpuBound() {
  let data = 'node';
  for (let i = 0; i < 400_000; i++) data = createHash('sha256').update(data).digest('hex');
  return data;
}

// (b) I/O-bound: 50 leituras concorrentes deste mesmo arquivo.
async function ioBound() {
  await Promise.all(Array.from({ length: 50 }, () => readFile(import.meta.filename)));
}

const blocked = await measure('CPU-bound síncrono (hashes)', async () => cpuBound());
const free = await measure('I/O assíncrono (50 leituras)', ioBound);

console.log(
  blocked > free * 2
    ? '\nConclusão: o trabalho síncrono impediu o loop de atender outros eventos.'
    : '\nConclusão inesperada: execute novamente; a máquina pode estar ociosa demais para medir.',
);
