/**
 * Solução 02 — isInside robusto
 *
 * path.relative já lida com normalização, separadores e, no win32, com
 * unidades diferentes (devolve um caminho absoluto) e com maiúsculas.
 */
import assert from 'node:assert/strict';
import path from 'node:path';

export function isInside(base, target, pathImpl = path) {
  const rel = pathImpl.relative(pathImpl.resolve(base), pathImpl.resolve(target));
  return rel !== '' && !rel.startsWith('..') && !pathImpl.isAbsolute(rel);
}

const { posix, win32 } = path;
assert.equal(isInside('/srv/app', '/srv/app/public/a.txt', posix), true);
assert.equal(isInside('/srv/app', '/srv/app', posix), false);
assert.equal(isInside('/srv/app', '/srv/app-secrets/key', posix), false);
assert.equal(isInside('/srv/app', '/srv/app/public/../../etc/passwd', posix), false);
assert.equal(isInside('/srv/app', '/srv/app/x/../y', posix), true);
assert.equal(isInside('C:\\app', 'C:\\app\\data\\f.txt', win32), true);
assert.equal(isInside('C:\\app', 'D:\\app\\data', win32), false);
assert.equal(isInside('C:\\app', 'C:\\APP\\data', win32), true);
console.log('✔ solução 02');
