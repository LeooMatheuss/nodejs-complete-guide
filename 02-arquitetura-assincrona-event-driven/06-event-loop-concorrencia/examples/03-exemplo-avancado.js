/**
 * Exemplo 03 (avançado) — Processar 1 milhão de registros sem travar o servidor.
 *
 * Cenário: calcular estatísticas de 1M de transações enquanto um "batimento"
 * (setInterval de 5ms) representa as outras requisições que o servidor precisa
 * atender. Comparamos:
 *   A) um único bloco síncrono;
 *   B) lotes de 10 mil itens com `await setImmediate()` entre eles.
 * Métrica: atraso máximo do Event Loop (monitorEventLoopDelay) e batimentos perdidos.
 */
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { setImmediate as yieldToLoop, setTimeout as delay } from 'node:timers/promises';

const transactions = Array.from({ length: 1_000_000 }, (_, i) => ({
  amount: ((i * 7919) % 10_000) / 100,
  approved: i % 13 !== 0,
}));

function createStats() {
  return { count: 0, total: 0, rejected: 0, max: 0 };
}
function accumulate(stats, t) {
  // Um pouco de trabalho "de verdade" por item.
  stats.count++;
  if (!t.approved) stats.rejected++;
  stats.total += Math.round(Math.sqrt(t.amount * 100) ** 2) / 100;
  if (t.amount > stats.max) stats.max = t.amount;
}

async function processInChunks(items, chunkSize, fn) {
  for (let i = 0; i < items.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, items.length);
    for (let j = i; j < end; j++) fn(items[j]);
    await yieldToLoop(); // cede a vez: timers e I/O rodam aqui
  }
}

async function measure(label, work) {
  const histogram = monitorEventLoopDelay({ resolution: 2 });
  let beats = 0;
  const heartbeat = setInterval(() => beats++, 5);
  histogram.enable();
  await delay(20);
  const t = performance.now();
  const stats = await work();
  const ms = performance.now() - t;
  await delay(20);
  histogram.disable();
  clearInterval(heartbeat);
  const expectedBeats = Math.floor((ms + 40) / 5);
  console.log(
    `${label.padEnd(22)} ${ms.toFixed(0).padStart(4)}ms | atraso máx. do loop ${(histogram.max / 1e6).toFixed(0).padStart(4)}ms | ` +
      `batimentos ${beats}/${expectedBeats} | total R$ ${stats.total.toFixed(2)}`,
  );
}

await measure('A) bloco síncrono', async () => {
  const s = createStats();
  for (const t of transactions) accumulate(s, t);
  return s;
});

await measure('B) lotes + setImmediate', async () => {
  const s = createStats();
  await processInChunks(transactions, 10_000, (t) => accumulate(s, t));
  return s;
});

console.log('\nB pode levar um pouco mais no total, mas o loop continua responsivo.');
