/**
 * Exemplo 02 (intermediário) — Ordem de execução: síncrono × assíncrono.
 *
 * Entrada:       nenhuma.
 * Processamento: agenda callbacks em filas diferentes (nextTick, microtasks,
 *                timers, check) e observa a ordem em que o Node os executa.
 * Saída:         mensagens numeradas na ordem real de execução.
 *
 * ⚠ Este arquivo é um ES Module (o package.json da raiz define "type": "module").
 *   Em ES Modules, o código de nível superior é avaliado dentro de um job de
 *   Promise; por isso as microtasks de Promise (3) rodam ANTES da fila de
 *   process.nextTick (4). Em CommonJS a ordem é inversa — compare com
 *   04-ordem-em-commonjs.cjs.
 */
import { readFile } from 'node:fs';

console.log('=== Parte 1: no módulo principal ===');

console.log('1. início (síncrono)');
setTimeout(() => console.log('5. setTimeout 0  (fase timers)'), 0);
setImmediate(() => console.log('6. setImmediate  (fase check)'));
Promise.resolve().then(() => console.log('3. Promise.then  (microtask)'));
process.nextTick(() => console.log('4. process.nextTick (fila nextTick)'));
console.log('2. fim (síncrono)');

// Observação: entre 5 e 6 a ordem NÃO é garantida no módulo principal.
// Ela depende de quanto tempo passou até o loop iniciar (≥ 1 ms ou não).

// Parte 2: dentro de um callback de I/O, a ordem é determinística.
// Esperamos a parte 1 terminar usando um timer maior antes de iniciar a parte 2.
setTimeout(() => {
  console.log('\n=== Parte 2: dentro de um callback de I/O ===');
  // import.meta.filename (Node ≥ 20.11) é o caminho deste próprio arquivo.
  readFile(import.meta.filename, () => {
    // Estamos na fase "poll". A próxima fase é "check" (setImmediate),
    // e só depois o loop volta para "timers".
    setTimeout(() => console.log('B. setTimeout 0'), 0);
    setImmediate(() => console.log('A. setImmediate (sempre antes, aqui)'));
  });
}, 20);
