/**
 * Exemplo 01 (básico) — Lendo e comparando versões SemVer.
 */
import { parse, compare, diff } from './semver-lite.js';

console.log("parse('5.1.0')          →", parse('5.1.0'));
console.log("parse('2.0.0-rc.1+b42') →", parse('2.0.0-rc.1+b42'), '(build metadata é ignorado)');
console.log("parse('1.2')            →", parse('1.2'), '(inválida: SemVer exige 3 partes)');

const versions = ['1.10.0', '1.2.0', '1.0.0-beta.11', '1.0.0', '1.0.0-alpha', '1.0.0-beta.2', '1.0.0-alpha.1', '0.9.9'];
console.log('\nordenação correta (não é ordem alfabética!):');
console.log('  alfabética:', [...versions].sort().join(' < '));
console.log('  SemVer    :', [...versions].sort(compare).join(' < '));

console.log('\ntipo de atualização:');
for (const [from, to] of [['4.21.2', '5.0.0'], ['5.0.1', '5.1.0'], ['5.1.0', '5.1.1'], ['2.0.0-rc.1', '2.0.0'], ['1.0.0', '1.0.0']]) {
  console.log(`  ${from.padEnd(11)} → ${to.padEnd(7)} : ${diff(from, to)}`);
}
