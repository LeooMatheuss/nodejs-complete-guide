/**
 * Solução 02 — Barramento com curingas e histórico
 *
 * O curinga é resolvido em publish: "a:b" também emite "a:*". Assim, a
 * assinatura continua sendo um simples `on` do EventEmitter.
 */
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';

const MAX_HISTORY = 100;

export class EventBus extends EventEmitter {
  #history = [];

  publish(topic, payload) {
    this.#history.push({ topic, payload });
    if (this.#history.length > MAX_HISTORY) this.#history.shift();

    this.emit(topic, payload);
    const separator = topic.lastIndexOf(':');
    if (separator !== -1) this.emit(`${topic.slice(0, separator)}:*`, payload, topic);
  }

  subscribe(pattern, fn) {
    this.on(pattern, fn);
    return () => this.off(pattern, fn);
  }

  history(limit = 10) {
    return this.#history.slice(-limit);
  }
}

const bus = new EventBus();
const exact = [];
const wildcard = [];
const unsubExact = bus.subscribe('order:placed', (p) => exact.push(p.id));
bus.subscribe('order:*', (p, topic) => wildcard.push(`${topic}#${p.id}`));

bus.publish('order:placed', { id: 1 });
bus.publish('order:cancelled', { id: 1 });
bus.publish('user:created', { id: 9 });
unsubExact();
bus.publish('order:placed', { id: 2 });

assert.deepEqual(exact, [1]);
assert.deepEqual(wildcard, ['order:placed#1', 'order:cancelled#1', 'order:placed#2']);
assert.deepEqual(bus.history(2).map((h) => h.topic), ['user:created', 'order:placed']);
for (let i = 0; i < 150; i++) bus.publish('tick', { i });
assert.equal(bus.history(1000).length, 100);
console.log('✔ solução 02');
