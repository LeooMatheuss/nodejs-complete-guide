/**
 * Solução 01 — MiniEmitter
 *
 * Decisões:
 *   - Map<string, Function[]>.
 *   - emit itera sobre uma CÓPIA da lista: remoções durante a emissão não
 *     afetam a iteração em curso (mesmo comportamento do nativo).
 *   - once embrulha a função e guarda a original em `wrapper.listener`,
 *     permitindo off(name, original) — o nativo faz o mesmo.
 */
import assert from 'node:assert/strict';

export class MiniEmitter {
  #listeners = new Map();

  on(name, fn) {
    if (typeof fn !== 'function') throw new TypeError('listener deve ser uma função');
    const list = this.#listeners.get(name) ?? [];
    list.push(fn);
    this.#listeners.set(name, list);
    return this;
  }

  once(name, fn) {
    const wrapper = (...args) => {
      this.off(name, wrapper);
      fn.apply(this, args);
    };
    wrapper.listener = fn;
    return this.on(name, wrapper);
  }

  off(name, fn) {
    const list = this.#listeners.get(name);
    if (!list) return this;
    const index = list.findIndex((l) => l === fn || l.listener === fn);
    if (index !== -1) list.splice(index, 1);
    if (list.length === 0) this.#listeners.delete(name);
    return this;
  }

  emit(name, ...args) {
    const list = this.#listeners.get(name);
    if (!list?.length) {
      if (name === 'error') throw args[0] instanceof Error ? args[0] : new Error(`Unhandled error: ${args[0]}`);
      return false;
    }
    for (const fn of [...list]) fn.apply(this, args);
    return true;
  }

  listenerCount(name) {
    return this.#listeners.get(name)?.length ?? 0;
  }
}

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
console.log('✔ solução 01');
