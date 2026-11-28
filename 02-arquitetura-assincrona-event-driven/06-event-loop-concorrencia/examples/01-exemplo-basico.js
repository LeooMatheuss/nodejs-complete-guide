/**
 * Exemplo 01 (básico) — Todas as filas, inclusive agendamentos aninhados.
 *
 * Para a ordem ser DETERMINÍSTICA, o cenário começa dentro de um callback de
 * I/O (fase poll). No módulo principal, a ordem entre setTimeout(0) e
 * setImmediate depende do tempo de inicialização do processo e pode variar.
 *
 * Saída: rótulos numerados na ordem real. Anote sua previsão antes de executar.
 */
import { readFile } from 'node:fs';

const log = (label) => console.log(label);

readFile(import.meta.filename, () => {
  // Estamos na fase POLL, dentro de um callback (macrotask).
  log('1  síncrono (início do callback de I/O)');

  setTimeout(() => {
    log('7  timeout A (fase timers, próxima volta do loop)');
    process.nextTick(() => log('8  nextTick dentro do timeout A (logo após A)'));
    Promise.resolve().then(() => log('9  microtask dentro do timeout A'));
  }, 0);

  setTimeout(() => log('10 timeout B (mesma fase timers, depois das filas de A)'), 0);

  setImmediate(() => {
    log('6  immediate (fase check: vem logo após poll)');
    // Um setImmediate agendado AQUI rodaria na próxima volta do loop — mas a
    // ordem dele em relação aos timeouts abaixo dependeria de 1ms já ter
    // passado ou não. Por isso ele foi deixado de fora deste exemplo.
  });

  Promise.resolve()
    .then(() => log('3  microtask 1'))
    .then(() => log('5  microtask 2 (encadeada: entra na fila só após a 1)'));

  queueMicrotask(() => log('4  queueMicrotask (mesma fila das Promises)'));

  // Dentro de um callback (CJS ou ESM), a fila nextTick vem antes das microtasks.
  process.nextTick(() => log('2  nextTick (prioridade sobre microtasks)'));
});
