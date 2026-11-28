/**
 * Exercício 02 — Lotes com orçamento de tempo      Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `processInBatches(items, fn, { budgetMs = 10 })` que
 *   processa os itens de forma síncrona até gastar `budgetMs` milissegundos,
 *   então cede a vez ao Event Loop (setImmediate) e continua. Resolve com o
 *   array de resultados `fn(item)` na ordem original.
 *
 * Objetivo: Equilibrar vazão e latência com base em tempo, não em contagem.
 *
 * Requisitos:
 *   - Ceder a vez ao loop sempre que o orçamento esgotar.
 *   - Um timer agendado no início deve disparar ANTES do fim do processamento
 *     (prova de que o loop não ficou bloqueado).
 *   - Devolver resultados na ordem.
 *
 * Restrições:
 *   - Não use Worker Threads.
 *   - Não use `await Promise.resolve()` para ceder a vez (não funciona — por quê?).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: o loop permanece responsivo; resultado correto.
 */
import assert from 'node:assert/strict';

export async function processInBatches(items, fn, { budgetMs = 10 } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
console.log('✔ exercício 02 concluído');
