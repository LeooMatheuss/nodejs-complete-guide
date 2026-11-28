/**
 * Exercício 02 — Adaptador para EventTarget         Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `toEventTarget(emitter, names)` que devolve um
 *   EventTarget espelhando os eventos `names` do emitter: cada emit(name, x)
 *   gera um CustomEvent(name, { detail: x }). Devolva também `dispose()` que
 *   remove os listeners do emitter.
 *
 * Objetivo: Fazer interoperabilidade entre as duas APIs de eventos.
 *
 * Requisitos:
 *   - Retornar { target, dispose }.
 *   - Se o emit tiver vários argumentos, `detail` é o array de argumentos;
 *     com um argumento, `detail` é o próprio valor.
 *   - Após dispose(), nenhum evento chega ao target e o emitter não tem
 *     listeners dos `names`.
 *
 * Restrições:
 *   - Use EventTarget e CustomEvent globais.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: limpeza e formato de `detail`.
 */
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';

export function toEventTarget(emitter, names) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const emitter = new EventEmitter();
const { target, dispose } = toEventTarget(emitter, ['message', 'pair']);
const received = [];
target.addEventListener('message', (e) => received.push(e.detail));
target.addEventListener('pair', (e) => received.push(e.detail));
emitter.emit('message', 'olá');
emitter.emit('pair', 1, 2);
emitter.emit('ignored', 'x');
dispose();
emitter.emit('message', 'depois do dispose');
assert.deepEqual(received, ['olá', [1, 2]]);
assert.equal(emitter.listenerCount('message') + emitter.listenerCount('pair'), 0);
console.log('✔ exercício 02 concluído');
