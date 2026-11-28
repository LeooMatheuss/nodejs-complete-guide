/**
 * Solução 02 — Lotes com orçamento de tempo
 *
 * `await Promise.resolve()` não serviria: a continuação é uma microtask e roda
 * antes de qualquer timer ou I/O. `setImmediate` agenda na fase check, então
 * timers e I/O pendentes têm a chance de rodar entre os lotes.
 */
import assert from 'node:assert/strict';
import { setImmediate as yieldToLoop } from 'node:timers/promises';

export async function processInBatches(items, fn, { budgetMs = 10 } = {}) {
  const results = new Array(items.length);
  let i = 0;
  while (i < items.length) {
    const deadline = performance.now() + budgetMs;
    // Verificar o relógio a cada item tem custo; aqui é aceitável. Em laços
    // muito curtos, verifique a cada N itens.
    while (i < items.length && performance.now() < deadline) {
      results[i] = fn(items[i]);
      i++;
    }
    if (i < items.length) await yieldToLoop();
  }
  return results;
}

const heavy = (n) => {
  let x = 0;
  for (let i = 0; i < 2_000; i++) x += Math.sqrt(n + i);
  return Math.round(x);
};
const items = Array.from({ length: 20_000 }, (_, i) => i);

let timerFired = false;
let finished = false;
setTimeout(() => {
  timerFired = true;
  assert.equal(finished, false, 'o timer deveria disparar antes do fim');
}, 5);

const results = await processInBatches(items, heavy, { budgetMs: 8 });
finished = true;
assert.equal(timerFired, true);
assert.equal(results.length, items.length);
assert.equal(results[123], heavy(123));
console.log('✔ solução 02');
