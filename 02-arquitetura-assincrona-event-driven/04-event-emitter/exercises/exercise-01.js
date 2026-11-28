/**
 * Exercício 01 — Seu próprio EventEmitter          Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente a classe `MiniEmitter` sem herdar de EventEmitter.
 *
 * Objetivo: Entender a mecânica interna (mapa evento → listeners).
 *
 * Requisitos:
 *   - on(name, fn) e off(name, fn); ambos retornam `this` (encadeável).
 *   - once(name, fn): chamado só na primeira emissão; deve poder ser removido
 *     com off(name, fn) ANTES de disparar (usando a função original).
 *   - emit(name, ...args): chama listeners em ordem, sincronamente; retorna
 *     true se havia listeners.
 *   - emit('error', err) sem listeners de 'error' → lançar `err`.
 *   - Remover um listener durante um emit não deve pular os demais listeners
 *     dessa mesma emissão.
 *   - listenerCount(name).
 *
 * Restrições:
 *   - Não use node:events.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: semântica igual à do EventEmitter nativo nos casos testados.
 */
import assert from 'node:assert/strict';

export class MiniEmitter {
  // TODO
}

// ——— Testes (não altere) ———
const e = new MiniEmitter();
const calls = [];
const a = (x) => calls.push(`a${x}`);
const b = (x) => calls.push(`b${x}`);
assert.equal(e.on('x', a).on('x', b), e);
assert.equal(e.emit('x', 1), true);
e.off('x', a);
e.emit('x', 2);
assert.deepEqual(calls, ['a1', 'b1', 'b2']);
assert.equal(e.emit('nada'), false);

const onceCalls = [];
const o = () => onceCalls.push('o');
e.once('y', o);
e.emit('y');
e.emit('y');
assert.deepEqual(onceCalls, ['o']);
e.once('z', o);
e.off('z', o);
assert.equal(e.listenerCount('z'), 0);

const order = [];
const first = () => { order.push(1); e.off('w', first); };
e.on('w', first).on('w', () => order.push(2));
e.emit('w');
assert.deepEqual(order, [1, 2]);

assert.throws(() => e.emit('error', new Error('boom')), { message: 'boom' });
e.on('error', () => {});
assert.doesNotThrow(() => e.emit('error', new Error('tratado')));
console.log('✔ exercício 01 concluído');
