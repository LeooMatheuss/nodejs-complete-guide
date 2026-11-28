/**
 * Solução 02 — Prevendo a ordem de execução
 *
 * Justificativa:
 *   A — síncrono, executa imediatamente.
 *   C — microtask de Promise. Em ES Modules o nível superior é avaliado
 *       dentro de um job de Promise, então a fila de microtasks é drenada
 *       ANTES da fila de nextTick.
 *   G — queueMicrotask usa a MESMA fila das Promises, em ordem FIFO.
 *   B — só agora o Node processa a fila de process.nextTick.
 *       (Em CommonJS, B viria antes de C e G.)
 *   (o loop inicia; a leitura do arquivo conclui na fase poll)
 *   D — dentro do callback de I/O, nextTick roda logo após o callback.
 *   E — após poll vem a fase check → setImmediate.
 *   F — só na próxima volta do loop, na fase timers.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs';

export function scenario(log, done) {
  log('A');
  readFile(import.meta.filename, () => {
    setTimeout(() => { log('F'); done(); }, 0);
    setImmediate(() => log('E'));
    process.nextTick(() => log('D'));
  });
  Promise.resolve().then(() => log('C'));
  process.nextTick(() => log('B'));
  queueMicrotask(() => log('G'));
}

export const expectedOrder = ['A', 'C', 'G', 'B', 'D', 'E', 'F'];

const calls = [];
scenario((x) => calls.push(x), () => {
  assert.deepEqual(calls, expectedOrder);
  console.log('✔ solução 02:', calls.join(' → '));
});
