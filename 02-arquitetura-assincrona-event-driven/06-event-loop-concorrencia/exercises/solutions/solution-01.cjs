/**
 * Solução 01 — Ordem de execução em CommonJS
 *
 *   A — síncrono, dentro do callback do fs.stat (fase poll).
 *   B — terminado o callback, o Node esvazia a fila nextTick.
 *   C — depois, a fila de microtasks.
 *   D — nextTick agendado DENTRO de uma microtask: assim que a fila de
 *       microtasks esvazia, o Node volta a processar a fila nextTick.
 *   E — após poll vem a fase check (setImmediate) — antes dos timers.
 *   F — próxima volta: fase timers.
 *   G — microtask agendada dentro do timer roda logo após o callback dele.
 *   H — setImmediate agendado no timer roda na fase check dessa mesma volta.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');

function scenario(log, done) {
  fs.stat(__filename, () => {
    setTimeout(() => {
      log('F');
      Promise.resolve().then(() => log('G'));
      setImmediate(() => { log('H'); done(); });
    }, 0);
    setImmediate(() => log('E'));
    Promise.resolve().then(() => {
      log('C');
      process.nextTick(() => log('D'));
    });
    process.nextTick(() => log('B'));
    log('A');
  });
}

const expectedOrder = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

const calls = [];
scenario((x) => calls.push(x), () => {
  assert.deepEqual(calls, expectedOrder);
  console.log('✔ solução 01:', calls.join(' → '));
});

module.exports = { scenario, expectedOrder };
