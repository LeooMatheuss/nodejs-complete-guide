/**
 * Solução 02 — Pool de concorrência
 *
 * Estratégia: criar `limit` "trabalhadores" assíncronos que retiram o próximo
 * índice de um contador compartilhado. Como JavaScript roda em uma thread,
 * `next++` é atômico em relação aos outros trabalhadores — sem condições de corrida.
 */
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

export async function mapWithConcurrency(items, limit, fn, { signal } = {}) {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError('limit deve ser inteiro ≥ 1');
  const results = new Array(items.length);
  let next = 0;
  let stopped = false;

  async function worker() {
    while (!stopped && next < items.length) {
      if (signal?.aborted) {
        stopped = true;
        throw signal.reason;
      }
      const index = next++;
      try {
        results[index] = await fn(items[index], index);
      } catch (error) {
        stopped = true; // os outros trabalhadores param de pegar itens
        throw error;
      }
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, worker);
  // Promise.all rejeita no primeiro erro; os trabalhadores restantes encerram
  // ao terminar o item atual porque `stopped` é true.
  await Promise.all(workers);
  return results;
}

let running = 0;
let peak = 0;
const started = [];
const work = async (n, i) => {
  started.push(i);
  running++;
  peak = Math.max(peak, running);
  await delay(10 + ((n * 7) % 20));
  running--;
  if (n === -1) throw new Error('item inválido');
  return n * 10;
};

assert.deepEqual(await mapWithConcurrency([1, 2, 3, 4, 5, 6, 7], 3, work), [10, 20, 30, 40, 50, 60, 70]);
assert.equal(peak, 3);

started.length = 0;
await assert.rejects(mapWithConcurrency([1, -1, 3, 4, 5, 6, 7, 8], 2, work), { message: 'item inválido' });
await delay(60);
assert.ok(started.length < 8, 'não deve iniciar todos os itens após a falha');

const controller = new AbortController();
setTimeout(() => controller.abort(new Error('cancelado')), 25);
await assert.rejects(mapWithConcurrency(Array(50).fill(1), 2, work, { signal: controller.signal }), { message: 'cancelado' });

assert.deepEqual(await mapWithConcurrency([], 3, work), []);
console.log('✔ solução 02');
