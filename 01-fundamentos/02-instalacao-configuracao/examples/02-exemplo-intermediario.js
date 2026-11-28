/**
 * Exemplo 02 (intermediário) — Quem recebe cada argumento?
 *
 * Experimente:
 *   node examples/02-exemplo-intermediario.js --modo=teste
 *   node --no-warnings examples/02-exemplo-intermediario.js a b
 *   NODE_OPTIONS="--max-old-space-size=256" node examples/02-exemplo-intermediario.js
 *
 * Saída: o que foi para o Node (execArgv), para o script (argv) e via ambiente.
 */
import v8 from 'node:v8';

// argv[0] = caminho do executável do node; argv[1] = caminho do script.
const [nodeBinary, script, ...userArgs] = process.argv;

console.log('Executável do Node   :', nodeBinary);
console.log('Script               :', script);
console.log('Argumentos do script :', userArgs.length ? userArgs : '(nenhum)');
console.log('Flags do Node        :', process.execArgv.length ? process.execArgv : '(nenhuma)');
console.log('NODE_OPTIONS         :', process.env.NODE_OPTIONS ?? '(não definida)');

// O limite do heap reflete --max-old-space-size (via flag ou NODE_OPTIONS).
const heapLimitMb = v8.getHeapStatistics().heap_size_limit / 1024 / 1024;
console.log('Limite do heap (MB)  :', heapLimitMb.toFixed(0));
