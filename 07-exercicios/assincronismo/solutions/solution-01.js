/**
 * Solução — Integrador de assincronismo
 *
 * - Cada job vira um objeto com resolve/reject (Promise.withResolvers).
 * - #pump() inicia jobs enquanto houver vaga; ao terminar um, chama #pump() de novo.
 * - Cada tentativa usa AbortSignal.timeout(timeoutMs); como o job pode ignorar o
 *   sinal, também "corremos" contra uma Promise que rejeita no abort.
 */
import assert from 'node:assert/strict';
import { EventEmitter, once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

export class JobQueue extends EventEmitter {
  #queue = [];
  #running = 0;
  #done = 0;
  #failed = 0;
  #options;

  constructor({ concurrency = 2, retries = 0, timeoutMs = 1000, backoffMs = 10 } = {}) {
    super();
    this.#options = { concurrency, retries, timeoutMs, backoffMs };
  }

  add(name, fn) {
    const { promise, resolve, reject } = Promise.withResolvers();
    this.#queue.push({ name, fn, resolve, reject });
    queueMicrotask(() => this.#pump());
    return promise;
  }

  stats() {
    return { running: this.#running, queued: this.#queue.length, done: this.#done, failed: this.#failed };
  }

  onIdle() {
    return this.#running === 0 && this.#queue.length === 0 ? Promise.resolve() : once(this, 'idle').then(() => {});
  }

  #pump() {
    while (this.#running < this.#options.concurrency && this.#queue.length > 0) {
      const job = this.#queue.shift();
      this.#running++;
      this.#run(job).finally(() => {
        this.#running--;
        this.#pump();
        if (this.#running === 0 && this.#queue.length === 0) this.emit('idle');
      });
    }
  }

  async #attempt(job, attempt) {
    const signal = AbortSignal.timeout(this.#options.timeoutMs);
    const aborted = new Promise((_, reject) => {
      signal.addEventListener('abort', () => reject(Object.assign(new Error(`timeout de ${this.#options.timeoutMs}ms`), { code: 'ETIMEDOUT' })), { once: true });
    });
    aborted.catch(() => {}); // evita rejeição não tratada quando o job termina antes
    return Promise.race([job.fn({ signal, attempt }), aborted]);
  }

  async #run(job) {
    const { retries, backoffMs } = this.#options;
    for (let attempt = 1; ; attempt++) {
      this.emit('job:start', { name: job.name, attempt });
      try {
        const result = await this.#attempt(job, attempt);
        this.#done++;
        this.emit('job:done', { name: job.name, result });
        return job.resolve(result);
      } catch (error) {
        if (attempt > retries) {
          this.#failed++;
          this.emit('job:failed', { name: job.name, error });
          return job.reject(error);
        }
        this.emit('job:retry', { name: job.name, attempt, error });
        await delay(backoffMs * 2 ** (attempt - 1));
      }
    }
  }
}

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
  queue.add('slow', work(500, 'nunca')),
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
console.log('✔ solução do integrador de assincronismo');
