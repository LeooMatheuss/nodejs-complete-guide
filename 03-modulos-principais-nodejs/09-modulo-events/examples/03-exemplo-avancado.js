/**
 * Exemplo 03 (avançado) — EventTarget/CustomEvent e events.on com `close`.
 */
import { EventEmitter, on } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

// 1) EventTarget: API da web. Um único argumento (o evento), dados em `detail`.
class Thermostat extends EventTarget {
  #celsius = 20;
  set(celsius) {
    const previous = this.#celsius;
    this.#celsius = celsius;
    this.dispatchEvent(new CustomEvent('change', { detail: { previous, celsius } }));
  }
}

const thermostat = new Thermostat();
const session = new AbortController();
thermostat.addEventListener('change', (e) => console.log('1) mudança:', e.detail), { signal: session.signal });
thermostat.addEventListener('change', () => console.log('   (aviso único)'), { once: true });
thermostat.set(22);
thermostat.set(25);
session.abort(); // remove o listener registrado com esse signal
thermostat.set(18); // ninguém mais escuta
console.log('   após abort: sem novas mensagens');

// 2) events.on com `close`: consome "progress" até o evento "done".
class Job extends EventEmitter {
  async run() {
    for (let pct = 25; pct <= 100; pct += 25) {
      await delay(5);
      this.emit('progress', pct);
    }
    this.emit('done');
  }
}

const job = new Job();
job.run();
const seen = [];
for await (const [progress] of on(job, 'progress', { close: ['done'] })) {
  seen.push(`${progress}%`);
}
console.log('2) progresso recebido:', seen.join(' → '), '| job terminou');
