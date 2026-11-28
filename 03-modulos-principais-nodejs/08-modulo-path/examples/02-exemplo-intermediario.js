/**
 * Exemplo 02 (intermediário) — join × resolve, cwd × dirname do módulo, POSIX × Win32.
 *
 * Execute de pastas diferentes para ver a diferença:
 *   node examples/02-exemplo-intermediario.js
 *   cd examples && node 02-exemplo-intermediario.js
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

console.log('— join × resolve —');
console.log("join('config', 'app.json')        :", path.join('config', 'app.json')); // relativo
console.log("resolve('config', 'app.json')     :", path.resolve('config', 'app.json')); // absoluto (a partir do cwd)
console.log("resolve('/etc', 'nginx', '/opt')  :", path.resolve('/etc', 'nginx', '/opt')); // '/opt' reinicia

console.log('\n— De onde partem os caminhos relativos? —');
console.log('process.cwd()         :', process.cwd()); // depende de onde o comando foi executado
console.log('import.meta.dirname   :', import.meta.dirname); // sempre a pasta deste arquivo
// Forma compatível com Node < 20.11:
console.log('fileURLToPath(dirname):', path.dirname(fileURLToPath(import.meta.url)));

const fragile = path.resolve('data', 'orders.json'); // quebra se executado de outra pasta
const robust = path.join(import.meta.dirname, 'data', 'orders.json'); // sempre aponta para o mesmo lugar
console.log('\nrelativo ao cwd (frágil)   :', fragile);
console.log('relativo ao módulo (robusto):', robust);

console.log('\n— Mesmo código, formatos diferentes —');
console.log("posix.join('dados', 'a.txt') :", path.posix.join('dados', 'a.txt'));
console.log("win32.join('C:\\\\dados', 'a.txt'):", path.win32.join('C:\\dados', 'a.txt'));
console.log("win32.parse('C:\\\\u\\\\f.txt')   :", path.win32.parse('C:\\u\\f.txt'));
// Convertendo separadores do Windows para URLs/POSIX:
console.log('win32 → posix               :', 'src\\api\\users.js'.split(path.win32.sep).join(path.posix.sep));
