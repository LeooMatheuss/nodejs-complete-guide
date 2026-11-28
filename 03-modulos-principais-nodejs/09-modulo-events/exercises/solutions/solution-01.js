/**
 * Solução 01 — Esperando vários eventos
 *
 * events.once já rejeita em 'error' e remove seus listeners quando o signal
 * é abortado. Basta um AbortController compartilhado: abortamos no timeout e
 * também no fim (sucesso ou falha) para limpar os "once" restantes.
 */
import assert from 'node:assert/strict';
import { EventEmitter, once } from 'node:events';

export async function waitForAll(emitter, names, { timeoutMs = 1000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(Object.assign(new Error(`eventos não emitidos em ${timeoutMs}ms: ${names.join(', ')}`), { code: 'ETIMEDOUT' }));
  }, timeoutMs);
  try {
    const results = await Promise.all(names.map((name) => once(emitter, name, { signal: controller.signal })));
    return Object.fromEntries(names.map((name, i) => [name, results[i][0]]));
  } catch (error) {
    // once rejeita com AbortError cujo `cause` é o motivo do abort.
    throw error.name === 'AbortError' && error.cause ? error.cause : error;
  } finally {
    clearTimeout(timer);
    controller.abort(); // remove listeners ainda registrados
  }
}

const app = new EventEmitter();
setTimeout(() => app.emit('db', 'postgres ok'), 10);
setTimeout(() => app.emit('cache', 'redis ok'), 20);
assert.deepEqual(await waitForAll(app, ['db', 'cache']), { db: 'postgres ok', cache: 'redis ok' });
assert.equal(app.listenerCount('db') + app.listenerCount('cache') + app.listenerCount('error'), 0);

const failing = new EventEmitter();
setTimeout(() => failing.emit('error', new Error('falha ao conectar')), 5);
await assert.rejects(waitForAll(failing, ['db']), { message: 'falha ao conectar' });
assert.equal(failing.listenerCount('db') + failing.listenerCount('error'), 0);

const slow = new EventEmitter();
await assert.rejects(waitForAll(slow, ['never'], { timeoutMs: 30 }), { code: 'ETIMEDOUT' });
assert.equal(slow.listenerCount('never'), 0);
console.log('✔ solução 01');
