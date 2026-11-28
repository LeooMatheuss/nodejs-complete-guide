/**
 * Exemplo 03 (avançado) — Pool de Worker Threads para CPU-bound.
 *
 * Tarefa: contar primos até 3 milhões, dividida em 12 fatias.
 * Compara: (A) thread principal × (B) pool com N workers.
 */
import { Worker } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { countPrimes } from './workers/prime-worker.js';

class WorkerPool {
  #workers = [];
  #queue = [];

  constructor(file, size) {
    for (let i = 0; i < size; i++) {
      const worker = new Worker(file);
      worker.on('error', (error) => console.error('worker falhou:', error));
      this.#workers.push({ worker, busy: false });
    }
  }

  run(task) {
    return new Promise((resolve, reject) => {
      this.#queue.push({ task, resolve, reject });
      this.#dispatch();
    });
  }

  #dispatch() {
    const idle = this.#workers.find((w) => !w.busy);
    if (!idle || this.#queue.length === 0) return;
    const { task, resolve, reject } = this.#queue.shift();
    idle.busy = true;
    idle.worker.once('message', (msg) => {
      idle.busy = false;
      msg.error ? reject(new Error(msg.error)) : resolve(msg.result);
      this.#dispatch();
    });
    idle.worker.postMessage(task);
  }

  async close() {
    await Promise.all(this.#workers.map(({ worker }) => worker.terminate()));
  }
}

const LIMIT = 3_000_000;
const SLICES = 12;
const step = Math.ceil(LIMIT / SLICES);
const tasks = Array.from({ length: SLICES }, (_, i) => ({ from: i * step, to: Math.min((i + 1) * step, LIMIT) }));

// A) Thread principal: bloqueia o Event Loop durante todo o cálculo.
let t = performance.now();
const sequential = tasks.reduce((sum, { from, to }) => sum + countPrimes(from, to), 0);
const mainMs = performance.now() - t;
console.log(`A) thread principal : ${sequential} primos em ${mainMs.toFixed(0)} ms (loop bloqueado o tempo todo)`);

// B) Pool: usa vários núcleos; a thread principal fica livre.
const size = Math.max(1, Math.min(availableParallelism() - 1, 4));
const pool = new WorkerPool(new URL('./workers/prime-worker.js', import.meta.url), size);
t = performance.now();
let ticks = 0;
const heartbeat = setInterval(() => ticks++, 10); // prova de que o loop segue livre
const parallel = (await Promise.all(tasks.map((task) => pool.run(task)))).reduce((a, b) => a + b, 0);
clearInterval(heartbeat);
const poolMs = performance.now() - t;
await pool.close();

console.log(`B) pool de ${size} workers : ${parallel} primos em ${poolMs.toFixed(0)} ms (${(mainMs / poolMs).toFixed(1)}× mais rápido)`);
console.log(`   batimentos do loop durante B: ${ticks} (a thread principal continuou respondendo)`);
console.log('   resultados iguais?', sequential === parallel);
