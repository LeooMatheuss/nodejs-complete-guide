/**
 * Exemplo 01 (básico) — Inspecionando listeners.
 */
import { EventEmitter, getEventListeners } from 'node:events';

const cache = new EventEmitter();
function onHit(key) { console.log(`  hit: ${key}`); }
function onMiss(key) { console.log(`  miss: ${key}`); }

cache.on('hit', onHit);
cache.once('miss', onMiss);
cache.prependOnceListener('miss', (key) => console.log(`  (primeiro miss do dia: ${key})`));

console.log('eventNames()          :', cache.eventNames());
console.log("listenerCount('miss') :", cache.listenerCount('miss'));
// listeners() devolve as funções originais...
console.log("listeners('miss')     :", cache.listeners('miss').map((f) => f.name || '(anônima)'));
// ...rawListeners() devolve os wrappers criados por once (com .listener = original).
console.log("rawListeners('miss')  :", cache.rawListeners('miss').map((f) => `${f.name} → ${f.listener?.name || '(anônima)'}`));
console.log('getEventListeners     :', getEventListeners(cache, 'hit').length, 'listener(s) de hit');

console.log('\nemitindo:');
cache.emit('miss', 'user:1');
cache.emit('miss', 'user:2'); // ninguém escuta mais: os dois eram once
cache.emit('hit', 'user:1');
console.log("\nlistenerCount('miss') depois:", cache.listenerCount('miss'));
console.log('defaultMaxListeners   :', EventEmitter.defaultMaxListeners);
