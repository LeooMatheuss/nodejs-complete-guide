/**
 * Exercício 01 — Timeout sem vazamentos          Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente:
 *   - `delay(ms, value)`: Promise que cumpre com `value` após `ms`.
 *   - `withTimeout(promise, ms)`: cumpre/rejeita como `promise`, ou rejeita com
 *     um erro cujo `code` é 'ETIMEDOUT' se `ms` passar antes.
 *
 * Objetivo: Usar Promise.race corretamente e liberar recursos (timers).
 *
 * Requisitos:
 *   - O erro de timeout deve ser `instanceof Error` com code 'ETIMEDOUT'.
 *   - O timer do timeout deve ser limpo quando a Promise original terminar
 *     (o teste verifica que o processo não fica "preso").
 *
 * Restrições:
 *   - Não use node:timers/promises (implemente com setTimeout).
 *
 * Resultado esperado: os testes passam em < 500ms.
 *
 * Critérios de avaliação: correção, limpeza do timer, erro informativo.
 */
import assert from 'node:assert/strict';

export function delay(ms, value) {
  // TODO
  return Promise.reject(new Error('Não implementado'));
}

export function withTimeout(promise, ms) {
  // TODO
  return Promise.reject(new Error('Não implementado'));
}

// ——— Testes (não altere) ———
const start = Date.now();
assert.equal(await delay(20, 'ok'), 'ok');
assert.equal(await withTimeout(delay(10, 'rápido'), 100), 'rápido');
await assert.rejects(withTimeout(delay(200, 'lento'), 30), { code: 'ETIMEDOUT' });
await assert.rejects(withTimeout(Promise.reject(new Error('original')), 100), { message: 'original' });
// Se o timer de 10s não for limpo, o processo fica vivo ~10s após este ponto.
await withTimeout(delay(5), 10_000);
assert.ok(Date.now() - start < 500);
console.log('✔ exercício 01 concluído');
