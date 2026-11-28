/**
 * Solução 02 — Gerenciador de desligamento
 *
 * Um único prazo global (Promise que resolve com 'timeout') disputa com cada
 * hook via Promise.race. Quando o prazo vence, os hooks restantes são
 * marcados como timeout sem serem iniciados.
 */
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

export function createShutdownManager({ timeoutMs = 5000 } = {}) {
  const hooks = [];
  let running = null;

  function register(name, hook) {
    if (running) throw new Error('desligamento já iniciado');
    hooks.push({ name, hook });
  }

  function shutdown(reason) {
    if (running) return running;
    running = (async () => {
      const TIMEOUT = Symbol('timeout');
      let timer;
      const deadline = new Promise((resolve) => {
        timer = setTimeout(resolve, timeoutMs, TIMEOUT);
      });
      const report = [];
      let expired = false;
      for (const { name, hook } of [...hooks].reverse()) {
        if (expired) {
          report.push({ name, ok: false, error: 'timeout' });
          continue;
        }
        try {
          const outcome = await Promise.race([Promise.resolve().then(() => hook(reason)), deadline]);
          if (outcome === TIMEOUT) {
            expired = true;
            report.push({ name, ok: false, error: 'timeout' });
          } else {
            report.push({ name, ok: true });
          }
        } catch (error) {
          report.push({ name, ok: false, error: error.message });
        }
      }
      clearTimeout(timer);
      return report;
    })();
    return running;
  }

  return { register, shutdown };
}

const order = [];
const m = createShutdownManager({ timeoutMs: 200 });
m.register('db', async () => { await delay(10); order.push('db'); });
m.register('queue', async () => { throw new Error('fila já estava fechada'); });
m.register('http', async () => { await delay(10); order.push('http'); });
const p1 = m.shutdown('SIGTERM');
const p2 = m.shutdown('SIGINT');
assert.equal(p1, p2, 'shutdown deve ser idempotente');
const report = await p1;
assert.deepEqual(order, ['http', 'db']);
assert.deepEqual(report.map((r) => [r.name, r.ok]), [['http', true], ['queue', false], ['db', true]]);
assert.match(report[1].error, /fila/);

const slow = createShutdownManager({ timeoutMs: 50 });
slow.register('fast', async () => {});
slow.register('stuck', () => new Promise(() => {}));
const r2 = await slow.shutdown('SIGTERM');
assert.deepEqual(r2, [{ name: 'stuck', ok: false, error: 'timeout' }, { name: 'fast', ok: false, error: 'timeout' }]);
console.log('✔ solução 02');
