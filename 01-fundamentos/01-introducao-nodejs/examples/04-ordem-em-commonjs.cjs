/**
 * Exemplo 04 (complementar) — A mesma ordem de execução, agora em CommonJS.
 *
 * A extensão .cjs força o Node a tratar o arquivo como CommonJS, mesmo com
 * "type": "module" no package.json.
 *
 * Saída esperada: em CommonJS a fila de process.nextTick é esvaziada ANTES
 * das microtasks de Promise — o inverso do que acontece no exemplo 02 (ESM).
 */
console.log('1. início (síncrono)');
Promise.resolve().then(() => console.log('4. Promise.then (microtask)'));
process.nextTick(() => console.log('3. process.nextTick'));
console.log('2. fim (síncrono)');
