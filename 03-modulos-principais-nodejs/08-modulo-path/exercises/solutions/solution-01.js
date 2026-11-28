/**
 * Solução 01 — Mapeando caminhos de build
 */
import assert from 'node:assert/strict';
import path from 'node:path';

const p = path.posix;

export function changeExtension(filePath, newExt) {
  const ext = newExt.startsWith('.') ? newExt : `.${newExt}`;
  const { dir, name } = p.parse(filePath);
  // format ignora `ext` se `base` existir — por isso passamos só dir/name/ext.
  return p.format({ dir, name, ext });
}

export function toDistPath(srcRoot, distRoot, filePath, newExt) {
  const rel = p.relative(srcRoot, filePath);
  if (rel.startsWith('..') || p.isAbsolute(rel)) throw new Error(`${filePath} não está em ${srcRoot}`);
  return changeExtension(p.join(distRoot, rel), newExt);
}

assert.equal(changeExtension('/app/src/index.ts', '.js'), '/app/src/index.js');
assert.equal(changeExtension('src/util.test.ts', 'js'), 'src/util.test.js');
assert.equal(changeExtension('Makefile', '.bak'), 'Makefile.bak');
assert.equal(toDistPath('/app/src', '/app/dist', '/app/src/api/users.ts', '.js'), '/app/dist/api/users.js');
assert.throws(() => toDistPath('/app/src', '/app/dist', '/app/other/x.ts', '.js'));
console.log('✔ solução 01');
