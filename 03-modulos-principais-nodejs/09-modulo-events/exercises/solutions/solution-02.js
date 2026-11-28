/**
 * Solução 02 — Adaptador para EventTarget
 */
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';

export function toEventTarget(emitter, names) {
  const target = new EventTarget();
  const bridges = names.map((name) => {
    const bridge = (...args) => target.dispatchEvent(new CustomEvent(name, { detail: args.length === 1 ? args[0] : args }));
    emitter.on(name, bridge);
    return [name, bridge];
  });
  const dispose = () => {
    for (const [name, bridge] of bridges) emitter.off(name, bridge);
  };
  return { target, dispose };
}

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
console.log('✔ solução 02');
