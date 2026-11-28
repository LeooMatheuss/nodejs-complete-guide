/**
 * Exemplo 03 (avançado) — Cancelamento, retry e iteração assíncrona.
 *
 * 1. fetchWithRetry com backoff exponencial que respeita AbortSignal.
 * 2. AbortSignal.timeout e AbortSignal.any (Node 20.3+) para combinar sinais.
 * 3. for await...of para processar um arquivo de log linha a linha.
 */
import { setTimeout } from 'node:timers/promises';
import { createReadStream } from 'node:fs';
import { writeFile, mkdtemp, rm } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { tmpdir } from 'node:os';
import path from 'node:path';

async function fetchWithRetry(task, { retries = 3, signal } = {}) {
  for (let attempt = 1; ; attempt++) {
    signal?.throwIfAborted();
    try {
      return await task({ signal, attempt });
    } catch (error) {
      if (signal?.aborted || attempt > retries) throw error; // cancelamento não é re-tentado
      console.log(`  tentativa ${attempt} falhou (${error.message}); aguardando ${2 ** attempt * 10}ms`);
      await setTimeout(2 ** attempt * 10, undefined, { signal });
    }
  }
}

// Serviço simulado: falha nas 2 primeiras tentativas e respeita o signal.
async function unstableService({ signal, attempt }) {
  await setTimeout(15, undefined, { signal });
  if (attempt < 3) throw new Error('503 Service Unavailable');
  return 'dados recebidos';
}

console.log('1) retry com backoff');
console.log('  resultado:', await fetchWithRetry(unstableService, { retries: 3 }));

console.log('2) cancelamento');
// Timeout de 30ms: aborta no meio das tentativas.
try {
  await fetchWithRetry(unstableService, { retries: 5, signal: AbortSignal.timeout(30) });
} catch (error) {
  // APIs nativas (como timers/promises) rejeitam com um AbortError cujo
  // `cause` é o motivo do sinal; já signal.throwIfAborted() lança o motivo direto.
  console.log(`  ${error.name} (causa: ${error.cause?.name ?? error.name})`); // AbortError (causa: TimeoutError)
}

// Combinar "cancelado pelo usuário" OU "timeout": o primeiro que ocorrer vence.
const userCancel = new AbortController();
const combined = AbortSignal.any([userCancel.signal, AbortSignal.timeout(1_000)]);
globalThis.setTimeout(() => userCancel.abort(new Error('usuário cancelou')), 10);
try {
  await fetchWithRetry(unstableService, { signal: combined });
} catch (error) {
  console.log('  sinal combinado →', error.cause?.message ?? error.message); // "usuário cancelou"
}

console.log('3) for await...of em um log');
const dir = await mkdtemp(path.join(tmpdir(), 'log-'));
const logFile = path.join(dir, 'app.log');
await writeFile(
  logFile,
  ['INFO servidor iniciado', 'WARN memória alta', 'ERROR conexão recusada', 'INFO requisição ok', 'ERROR timeout'].join('\n'),
);
const counts = {};
const lines = createInterface({ input: createReadStream(logFile), crlfDelay: Infinity });
for await (const line of lines) {
  // Cada iteração aguarda a próxima linha sem carregar o arquivo inteiro na memória.
  const level = line.split(' ')[0];
  counts[level] = (counts[level] ?? 0) + 1;
}
console.log('  contagem por nível:', counts);
await rm(dir, { recursive: true, force: true });
