/**
 * Exercício 01 — Transform de contagem              Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `createLineCounter()` que devolve um Transform que
 *   repassa os bytes SEM alteração e, ao terminar, emite o evento 'stats'
 *   com { bytes, lines } (lines = quantidade de "\n" + 1 se o último trecho
 *   não terminar com "\n" e não for vazio).
 *
 * Objetivo: Implementar _transform e _flush preservando o fluxo de dados.
 *
 * Requisitos:
 *   - Os dados devem chegar ao destino idênticos aos originais.
 *   - Contar bytes (não caracteres).
 *   - 'stats' emitido exatamente uma vez, antes de 'end'.
 *
 * Restrições:
 *   - Use stream.Transform. Sem bibliotecas.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: passa os dados intactos; contagem correta com UTF-8.
 */
import assert from 'node:assert/strict';
import { Transform, Readable, Writable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

export function createLineCounter() {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
console.log('✔ exercício 01 concluído');
