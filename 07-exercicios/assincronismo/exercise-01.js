/**
 * Integrador — Assincronismo: fila de jobs             Nível 4 (desafio real)
 *
 * Enunciado: Implemente `JobQueue` (estende EventEmitter):
 *   new JobQueue({ concurrency = 2, retries = 0, timeoutMs = 1000, backoffMs = 10 })
 *   - add(name, fn): enfileira fn({ signal, attempt }) e devolve uma Promise
 *     com o resultado final (ou rejeita após esgotar as tentativas).
 *   - Eventos: 'job:start' {name, attempt} · 'job:retry' {name, attempt, error}
 *              'job:done' {name, result} · 'job:failed' {name, error} · 'idle'
 *   - stats(): { running, queued, done, failed }
 *   - onIdle(): Promise que resolve quando não houver jobs rodando nem na fila.
 *
 * Objetivo: Combinar Promises, async/await, EventEmitter e AbortSignal.
 *
 * Requisitos:
 *   - Nunca mais de `concurrency` jobs rodando.
 *   - Cada tentativa recebe um AbortSignal que aborta após timeoutMs; o
 *     timeout conta como falha (e pode ser re-tentado).
 *   - Entre tentativas, esperar backoffMs * 2^(attempt-1).
 *   - Ordem FIFO de início.
 *   - 'idle' emitido sempre que a fila esvaziar.
 *
 * Restrições:
 *   - Sem bibliotecas.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: limite de concorrência, retry/timeout corretos,
 *   eventos, ausência de rejeições não tratadas.
 */
import assert from 'node:assert/strict';
import { EventEmitter, once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

export class JobQueue extends EventEmitter {
  // TODO
}

// ——— Testes (não altere) ———
const queue = new JobQueue({ concurrency: 2, retries: 2, timeoutMs: 50, backoffMs: 5 });
const events = [];
for (const e of ['job:start', 'job:retry', 'job:done', 'job:failed']) queue.on(e, (p) => events.push(`${e}:${p.name}`));
let running = 0;
let peak = 0;
const work = (ms, value) => async ({ signal }) => {
  running++;
  peak = Math.max(peak, running);
  try {
    await delay(ms, undefined, { signal });
    return value;
  } finally {
    running--;
  }
};
let flakyAttempts = 0;
const flaky = async () => {
  flakyAttempts++;
  if (flakyAttempts < 3) throw new Error('instável');
  return 'ok na 3ª';
};

const results = await Promise.allSettled([
  queue.add('a', work(20, 'A')),
  queue.add('b', work(20, 'B')),
  queue.add('c', work(10, 'C')),
  queue.add('flaky', flaky),
  queue.add('slow', work(500, 'nunca')), // sempre estoura o timeout
]);
assert.deepEqual(results.slice(0, 4).map((r) => r.value), ['A', 'B', 'C', 'ok na 3ª']);
assert.equal(results[4].status, 'rejected');
assert.equal(peak, 2);
assert.equal(flakyAttempts, 3);
assert.deepEqual(events.filter((e) => e.startsWith('job:start')).slice(0, 3), ['job:start:a', 'job:start:b', 'job:start:c']);
assert.equal(events.filter((e) => e === 'job:retry:slow').length, 2);
assert.ok(events.includes('job:failed:slow'));
await queue.onIdle();
assert.deepEqual(queue.stats(), { running: 0, queued: 0, done: 4, failed: 1 });
const idle = once(queue, 'idle');
queue.add('late', work(5, 'L'));
await idle;
console.log('✔ integrador de assincronismo concluído');
