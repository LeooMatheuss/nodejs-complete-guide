/**
 * Solução 01 — Caminhos de busca em node_modules
 *
 * Mesmo princípio de Module._nodeModulePaths no código do Node: sobe um
 * diretório por vez, anexando "node_modules", exceto quando o próprio
 * diretório já se chama node_modules.
 */
import assert from 'node:assert/strict';
import path from 'node:path';

const p = path.posix;

export function nodeModulesPaths(fromDir) {
  const result = [];
  let current = p.resolve(fromDir);
  for (;;) {
    if (p.basename(current) !== 'node_modules') {
      result.push(current === '/' ? '/node_modules' : p.join(current, 'node_modules'));
    }
    if (current === '/') break;
    current = p.dirname(current);
  }
  return result;
}

assert.deepEqual(nodeModulesPaths('/app/src/routes'), [
  '/app/src/routes/node_modules',
  '/app/src/node_modules',
  '/app/node_modules',
  '/node_modules',
]);
assert.deepEqual(nodeModulesPaths('/app/node_modules/express/lib'), [
  '/app/node_modules/express/lib/node_modules',
  '/app/node_modules/express/node_modules',
  '/app/node_modules',
  '/node_modules',
]);
assert.deepEqual(nodeModulesPaths('/'), ['/node_modules']);
console.log('✔ solução 01');
