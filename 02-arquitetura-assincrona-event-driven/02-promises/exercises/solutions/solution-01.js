/**
 * Solução 01 — Timeout sem vazamentos
 */
import assert from 'node:assert/strict';

export function delay(ms, value) {
  return new Promise((resolve) => setTimeout(resolve, ms, value));
}

export function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(`Operação excedeu ${ms}ms`);
      error.code = 'ETIMEDOUT';
      reject(error);
    }, ms);
  });
  // finally limpa o timer tanto no sucesso quanto na falha.
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

const start = Date.now();
assert.equal(await delay(20, 'ok'), 'ok');
assert.equal(await withTimeout(delay(10, 'rápido'), 100), 'rápido');
await assert.rejects(withTimeout(delay(200, 'lento'), 30), { code: 'ETIMEDOUT' });
await assert.rejects(withTimeout(Promise.reject(new Error('original')), 100), { message: 'original' });
await withTimeout(delay(5), 10_000);
assert.ok(Date.now() - start < 500);
console.log('✔ solução 01');
