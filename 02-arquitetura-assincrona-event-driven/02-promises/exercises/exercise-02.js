/**
 * Exercício 02 — Recriando combinadores          Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `promiseAll(iterable)` e `promiseAllSettled(iterable)`
 *   com o mesmo comportamento observável dos métodos nativos.
 *
 * Objetivo: Compreender profundamente como os combinadores funcionam.
 *
 * Requisitos:
 *   - Aceitar qualquer iterável (array, Set...) contendo Promises OU valores comuns.
 *   - Preservar a ordem original nos resultados.
 *   - promiseAll: rejeitar com o primeiro motivo; iterável vazio → cumprir com [].
 *   - promiseAllSettled: objetos { status: 'fulfilled', value } ou
 *     { status: 'rejected', reason }.
 *
 * Restrições:
 *   - Não use Promise.all, Promise.allSettled, Promise.race nem Promise.any.
 *   - Pode usar new Promise e Promise.resolve.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: ordem preservada, tratamento de valores não-Promise, iterável vazio.
 */
import assert from 'node:assert/strict';

export function promiseAll(iterable) {
  // TODO
  return Promise.reject(new Error('Não implementado'));
}

export function promiseAllSettled(iterable) {
  // TODO
  return Promise.reject(new Error('Não implementado'));
}

// ——— Testes (não altere) ———
const later = (v, ms, fail) => new Promise((res, rej) => setTimeout(() => (fail ? rej(new Error(v)) : res(v)), ms));

assert.deepEqual(await promiseAll([later('a', 30), 'b', later('c', 5)]), ['a', 'b', 'c']);
assert.deepEqual(await promiseAll(new Set([1, Promise.resolve(2)])), [1, 2]);
assert.deepEqual(await promiseAll([]), []);
await assert.rejects(promiseAll([later('x', 30), later('primeiro', 5, true), later('segundo', 10, true)]), {
  message: 'primeiro',
});
assert.deepEqual(await promiseAllSettled([later('ok', 10), later('ruim', 5, true), 3]), [
  { status: 'fulfilled', value: 'ok' },
  { status: 'rejected', reason: new Error('ruim') },
  { status: 'fulfilled', value: 3 },
]);
assert.deepEqual(await promiseAllSettled([]), []);
console.log('✔ exercício 02 concluído');
