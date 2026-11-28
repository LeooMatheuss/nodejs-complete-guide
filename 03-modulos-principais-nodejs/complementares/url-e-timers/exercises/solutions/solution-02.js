/**
 * Solução 02 — Cache com TTL
 *
 * Guardamos o instante de expiração junto do valor. A varredura periódica é
 * opcional e limita a memória ocupada por chaves que nunca mais são lidas.
 */
import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';

export class TtlCache {
  #entries = new Map();
  #defaultTtlMs;
  #sweeper = null;

  constructor({ defaultTtlMs = 1000, sweepIntervalMs = 0 } = {}) {
    this.#defaultTtlMs = defaultTtlMs;
    if (sweepIntervalMs > 0) {
      this.#sweeper = setInterval(() => this.#sweep(), sweepIntervalMs);
      this.#sweeper.unref(); // não mantém o processo vivo
    }
  }

  #expired(entry, now = performance.now()) {
    return entry.expiresAt <= now;
  }

  #sweep() {
    const now = performance.now();
    for (const [key, entry] of this.#entries) if (this.#expired(entry, now)) this.#entries.delete(key);
  }

  set(key, value, ttlMs = this.#defaultTtlMs) {
    this.#entries.set(key, { value, expiresAt: performance.now() + ttlMs });
    return this;
  }

  get(key) {
    const entry = this.#entries.get(key);
    if (!entry) return undefined;
    if (this.#expired(entry)) {
      this.#entries.delete(key);
      return undefined;
    }
    return entry.value;
  }

  has(key) {
    return this.get(key) !== undefined;
  }

  delete(key) {
    return this.#entries.delete(key);
  }

  get size() {
    this.#sweep();
    return this.#entries.size;
  }

  close() {
    clearInterval(this.#sweeper);
    this.#sweeper = null;
  }
}

const cache = new TtlCache({ defaultTtlMs: 40, sweepIntervalMs: 10 });
cache.set('a', 1);
cache.set('b', 2, 200);
assert.equal(cache.get('a'), 1);
assert.equal(cache.size, 2);
await sleep(60);
assert.equal(cache.get('a'), undefined);
assert.equal(cache.has('a'), false);
assert.equal(cache.get('b'), 2);
assert.equal(cache.size, 1);
cache.delete('b');
assert.equal(cache.size, 0);
console.log('✔ solução 02');
