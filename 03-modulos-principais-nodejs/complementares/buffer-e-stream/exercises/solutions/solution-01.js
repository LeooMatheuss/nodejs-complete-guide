/**
 * Solução 01 — Transform de contagem
 *
 * Contamos o byte 0x0A ("\n") direto no Buffer: não é preciso decodificar
 * texto, e "\n" nunca aparece dentro de um caractere UTF-8 multibyte.
 */
import assert from 'node:assert/strict';
import { Transform, Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const NEWLINE = 0x0a;

export function createLineCounter() {
  let bytes = 0;
  let newlines = 0;
  let lastByte = null;
  return new Transform({
    transform(chunk, encoding, callback) {
      bytes += chunk.length;
      for (const byte of chunk) if (byte === NEWLINE) newlines++;
      if (chunk.length) lastByte = chunk[chunk.length - 1];
      callback(null, chunk); // repassa intacto
    },
    flush(callback) {
      const lines = newlines + (lastByte !== null && lastByte !== NEWLINE ? 1 : 0);
      this.emit('stats', { bytes, lines });
      callback();
    },
  });
}

async function run(chunks) {
  const counter = createLineCounter();
  let stats;
  let statsCalls = 0;
  counter.on('stats', (s) => { stats = s; statsCalls++; });
  const received = [];
  await pipeline(Readable.from(chunks.map((c) => Buffer.from(c))), counter, new Writable({
    write(chunk, enc, cb) { received.push(chunk); cb(); },
  }));
  return { stats, statsCalls, output: Buffer.concat(received).toString() };
}
const r1 = await run(['ação\nlinha', ' 2\n', 'fim']);
assert.equal(r1.output, 'ação\nlinha 2\nfim');
assert.deepEqual(r1.stats, { bytes: Buffer.byteLength('ação\nlinha 2\nfim'), lines: 3 });
assert.equal(r1.statsCalls, 1);
assert.deepEqual((await run(['a\nb\n'])).stats, { bytes: 4, lines: 2 });
assert.deepEqual((await run([])).stats, { bytes: 0, lines: 0 });
console.log('✔ solução 01');
