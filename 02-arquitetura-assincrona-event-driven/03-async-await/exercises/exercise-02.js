/**
 * Exercício 02 — Pool de concorrência              Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `mapWithConcurrency(items, limit, fn, { signal })`
 *   que aplica `fn(item, index)` a cada item com no máximo `limit` execuções
 *   simultâneas e resolve com os resultados na ordem original.
 *
 * Objetivo: Controlar a carga sobre recursos externos (APIs, banco).
 *
 * Requisitos:
 *   - Nunca mais de `limit` chamadas em andamento.
 *   - Resultados na ordem original.
 *   - Se `fn` rejeitar: rejeitar com esse erro e não iniciar novos itens.
 *   - Se `signal` for abortado: rejeitar com signal.reason e não iniciar novos itens.
 *
 * Restrições:
 *   - Sem bibliotecas (p-limit, p-map...).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: limite respeitado, ordem preservada, parada correta.
 */
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

export async function mapWithConcurrency(items, limit, fn, { signal } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
console.log('✔ exercício 02 concluído');
