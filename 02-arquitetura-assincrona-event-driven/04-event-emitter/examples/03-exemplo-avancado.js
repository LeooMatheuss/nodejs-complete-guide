/**
 * Exemplo 03 (avançado) — Eventos como async iterators, rejeições e vazamentos.
 */
import { EventEmitter, on, once, addAbortListener } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

// 1) events.on: transforma emissões em um async iterator — consumo com for await.
const sensor = new EventEmitter();
const controller = new AbortController();
(async () => {
  for (let i = 1; i <= 5; i++) {
    await delay(5);
    sensor.emit('reading', { celsius: 20 + i });
  }
  controller.abort(); // encerra a iteração do consumidor
})();

const readings = [];
try {
  for await (const [reading] of on(sensor, 'reading', { signal: controller.signal })) {
    readings.push(reading.celsius);
  }
} catch (error) {
  if (error.name !== 'AbortError') throw error; // abort é o fim esperado
}
console.log('1) leituras via for await:', readings);

// 2) captureRejections: rejeições de listeners async viram evento 'error'.
const safe = new EventEmitter({ captureRejections: true });
safe.on('job', async (id) => {
  await delay(1);
  throw new Error(`job ${id} falhou dentro de um listener async`);
});
safe.on('error', (err) => console.log('2) capturado pelo evento error:', err.message));
safe.emit('job', 7);
await delay(10);

// 3) once com timeout: aguardar um evento sem esperar para sempre.
//    Atenção: os timers de AbortSignal.timeout() são "unref" — sozinhos, NÃO
//    mantêm o processo vivo. Se nada mais estiver pendente, o Node encerra com
//    "unsettled top-level await" (código 13). Aqui usamos um timer comum.
const service = new EventEmitter();
const timeout = new AbortController();
const timer = setTimeout(() => timeout.abort(new Error('serviço não ficou pronto em 20ms')), 20);
try {
  await once(service, 'ready', { signal: timeout.signal });
} catch (error) {
  console.log('3) once expirou:', error.name, '→', error.cause?.message);
} finally {
  clearTimeout(timer);
}

// 4) Vazamento de listeners: adicionar sem remover dispara um aviso (uma vez por evento).
process.once('warning', (w) => console.log(`4) aviso do Node: ${w.name}`));
const bus = new EventEmitter();
for (let i = 0; i < 11; i++) bus.on('message', () => {}); // limite padrão: 10
await delay(5);

// Correção: vincular a remoção ao ciclo de vida do consumidor com um AbortSignal.
// events.addAbortListener (Node 20.5+) registra o "abort" de forma segura.
function subscribe(emitter, name, fn, signal) {
  emitter.on(name, fn);
  addAbortListener(signal, () => emitter.off(name, fn));
}
const consumer = new AbortController();
const bus2 = new EventEmitter();
subscribe(bus2, 'message', () => {}, consumer.signal);
console.log('   listeners antes do abort:', bus2.listenerCount('message'));
consumer.abort(); // o consumidor terminou → listener removido
console.log('   listeners após o abort  :', bus2.listenerCount('message'));
