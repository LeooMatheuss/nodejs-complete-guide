/**
 * Exercício 01 — Esperando vários eventos           Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `waitForAll(emitter, names, { timeoutMs })` que
 *   resolve quando TODOS os eventos em `names` tiverem sido emitidos ao menos
 *   uma vez, com um objeto { [name]: primeiroArgumento }.
 *
 * Objetivo: Combinar events.once, Promise.all e cancelamento.
 *
 * Requisitos:
 *   - Rejeitar se o emissor emitir 'error' antes.
 *   - Rejeitar com error.code === 'ETIMEDOUT' após timeoutMs.
 *   - Não deixar listeners pendurados após resolver ou rejeitar
 *     (o teste verifica com listenerCount).
 *
 * Restrições:
 *   - Use node:events (once) e AbortController.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: limpeza de listeners e timers.
 */
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';

export async function waitForAll(emitter, names, { timeoutMs = 1000 } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
console.log('✔ exercício 01 concluído');
