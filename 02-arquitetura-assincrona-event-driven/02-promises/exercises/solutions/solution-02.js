/**
 * Solução 02 — Recriando combinadores
 *
 * Pontos-chave:
 *   - Promise.resolve(item) normaliza valores comuns e "thenables".
 *   - Gravar por índice (results[i]) preserva a ordem original.
 *   - Contamos as conclusões; não podemos usar results.length (array esparso).
 */
import assert from 'node:assert/strict';

export function promiseAll(iterable) {
  return new Promise((resolve, reject) => {
    const items = [...iterable];
    const results = new Array(items.length);
    let remaining = items.length;
    if (remaining === 0) return resolve(results);

    items.forEach((item, index) => {
      Promise.resolve(item).then((value) => {
        results[index] = value;
        if (--remaining === 0) resolve(results);
      }, reject); // a primeira rejeição vence; as próximas são ignoradas
    });
  });
}

export function promiseAllSettled(iterable) {
  // Reutiliza promiseAll: cada item é convertido numa Promise que NUNCA rejeita.
  return promiseAll(
    [...iterable].map((item) =>
      Promise.resolve(item).then(
        (value) => ({ status: 'fulfilled', value }),
        (reason) => ({ status: 'rejected', reason }),
      ),
    ),
  );
}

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
console.log('✔ solução 02');
