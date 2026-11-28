/**
 * Solução 02 — exports com curingas
 */
import assert from 'node:assert/strict';

const notExported = (subpath) =>
  Object.assign(new Error(`subpath "${subpath}" não exportado`), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });

function pickCondition(target, conditions, subpath) {
  if (target === null) throw notExported(subpath);
  if (typeof target === 'string') return target;
  for (const [condition, value] of Object.entries(target)) {
    if (condition === 'default' || conditions.includes(condition)) return pickCondition(value, conditions, subpath);
  }
  throw notExported(subpath);
}

export function resolveSubpath(exportsField, subpath, conditions = ['import', 'node']) {
  const map = typeof exportsField === 'string' ? { '.': exportsField } : exportsField;

  if (Object.hasOwn(map, subpath)) return pickCondition(map[subpath], conditions, subpath);

  // Curingas: escolhe o padrão com o prefixo mais longo que casar.
  const candidates = Object.keys(map)
    .filter((key) => key.includes('*'))
    .map((key) => ({ key, prefix: key.slice(0, key.indexOf('*')), suffix: key.slice(key.indexOf('*') + 1) }))
    .filter(({ prefix, suffix }) => subpath.startsWith(prefix) && subpath.endsWith(suffix) && subpath.length >= prefix.length + suffix.length)
    .sort((a, b) => b.prefix.length - a.prefix.length);

  if (candidates.length === 0) throw notExported(subpath);
  const { key, prefix, suffix } = candidates[0];
  const captured = subpath.slice(prefix.length, subpath.length - suffix.length);
  return pickCondition(map[key], conditions, subpath).replaceAll('*', captured);
}

const exportsField = {
  '.': { import: './dist/index.mjs', require: './dist/index.cjs' },
  './utils': './dist/utils.js',
  './features/*': { import: './dist/features/*.mjs', default: './dist/features/*.js' },
  './features/internal': null,
};
assert.equal(resolveSubpath(exportsField, '.'), './dist/index.mjs');
assert.equal(resolveSubpath(exportsField, '.', ['require']), './dist/index.cjs');
assert.equal(resolveSubpath(exportsField, './utils'), './dist/utils.js');
assert.equal(resolveSubpath(exportsField, './features/auth'), './dist/features/auth.mjs');
assert.equal(resolveSubpath(exportsField, './features/auth', ['require']), './dist/features/auth.js');
assert.throws(() => resolveSubpath(exportsField, './features/internal'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
assert.throws(() => resolveSubpath(exportsField, './dist/utils.js'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
assert.equal(resolveSubpath('./index.js', '.'), './index.js');
console.log('✔ solução 02');
