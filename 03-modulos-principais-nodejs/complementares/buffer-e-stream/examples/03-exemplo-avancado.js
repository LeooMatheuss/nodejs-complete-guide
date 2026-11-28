/**
 * Exemplo 03 (avançado) — Backpressure na prática.
 *
 * Um Writable "lento" (simula disco/rede) recebe ~50 MB de dados.
 *   A) produtor que IGNORA o retorno de write(): os dados se acumulam no buffer interno.
 *   B) produtor que respeita write() === false e espera 'drain': buffer limitado.
 *
 * Métrica: `writableLength` (bytes esperando no buffer do Writable) — mostra
 * exatamente quanta memória está sendo retida por falta de backpressure.
 * Cada chunk é um Buffer NOVO (como dados vindos de um arquivo ou da rede).
 */
import { Writable } from 'node:stream';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

const CHUNK_SIZE = 64 * 1024; // 64 KiB
const TOTAL_CHUNKS = 800; // ~50 MB

function slowSink() {
  return new Writable({
    highWaterMark: 256 * 1024,
    async write(chunk, encoding, callback) {
      await delay(0); // consumidor mais lento que o produtor
      callback();
    },
  });
}

async function produce(label, respectBackpressure) {
  const sink = slowSink();
  let peakBuffered = 0;
  let pauses = 0;
  for (let i = 0; i < TOTAL_CHUNKS; i++) {
    const ok = sink.write(Buffer.alloc(CHUNK_SIZE, i % 256));
    peakBuffered = Math.max(peakBuffered, sink.writableLength);
    if (!ok && respectBackpressure) {
      pauses++;
      await once(sink, 'drain'); // espera o buffer esvaziar
    }
  }
  sink.end();
  await once(sink, 'finish');
  console.log(
    `${label.padEnd(30)} pico retido no buffer: ${(peakBuffered / 1024 / 1024).toFixed(2).padStart(6)} MB ` +
      `(highWaterMark ${(sink.writableHighWaterMark / 1024).toFixed(0)} KiB) | pausas: ${pauses}`,
  );
}

await produce('A) ignorando backpressure', false);
await produce('B) respeitando backpressure', true);
console.log('\nSem backpressure, TODOS os dados ficam retidos na memória até o destino consumir.');
console.log('Com backpressure, a memória retida fica limitada a ~highWaterMark + 1 chunk.');
