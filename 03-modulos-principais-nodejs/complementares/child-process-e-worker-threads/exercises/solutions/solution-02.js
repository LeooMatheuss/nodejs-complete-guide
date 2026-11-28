/**
 * Solução 02 — Função em uma Worker Thread
 *
 * Por que `fn` não pode usar variáveis externas? Cada worker tem seu próprio
 * heap V8 e contexto global. Enviamos apenas o TEXTO da função; ao recriá-la
 * dentro do worker, as closures (variáveis do escopo original) não existem lá.
 * Dados só atravessam a fronteira por cópia (structured clone).
 */
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';

export function runInWorker(fn, data, { timeoutMs = 2000 } = {}) {
  const source = `
    const { parentPort, workerData } = require('node:worker_threads');
    const fn = (${fn.toString()});
    Promise.resolve()
      .then(() => fn(workerData))
      .then((result) => parentPort.postMessage({ result }), (error) => parentPort.postMessage({ error: String(error?.message ?? error) }));
  `;
  return new Promise((resolve, reject) => {
    // eval: true executa o código como CommonJS (por isso o require acima).
    const worker = new Worker(source, { eval: true, workerData: data });
    const timer = setTimeout(() => {
      worker.terminate();
      reject(Object.assign(new Error(`worker excedeu ${timeoutMs}ms`), { code: 'ETIMEDOUT' }));
    }, timeoutMs);

    const cleanup = () => {
      clearTimeout(timer);
      worker.terminate();
    };
    worker.once('message', (msg) => {
      cleanup();
      msg.error !== undefined ? reject(new Error(msg.error)) : resolve(msg.result);
    });
    worker.once('error', (error) => {
      cleanup();
      reject(error);
    });
  });
}

const sumSquares = (n) => {
  let s = 0;
  for (let i = 1; i <= n; i++) s += i * i;
  return s;
};
assert.equal(await runInWorker(sumSquares, 1000), sumSquares(1000));
assert.deepEqual(await runInWorker((o) => ({ ...o, doubled: o.x * 2 }), { x: 21 }), { x: 21, doubled: 42 });
await assert.rejects(runInWorker(() => { throw new Error('falha no worker'); }, null), { message: 'falha no worker' });
await assert.rejects(runInWorker(() => { for (;;); }, null, { timeoutMs: 100 }), { code: 'ETIMEDOUT' });
console.log('✔ solução 02');
