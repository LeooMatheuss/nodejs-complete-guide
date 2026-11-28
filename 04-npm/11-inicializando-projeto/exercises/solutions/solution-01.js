/**
 * Solução 01 — Gerador de package.json
 */
import assert from 'node:assert/strict';

const NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

export function createPackageJson({ name, kind, node = '22' }) {
  if (typeof name !== 'string' || !NAME.test(name) || name.length > 214) throw new TypeError(`nome de pacote inválido: "${name}"`);
  const base = {
    name,
    version: '0.1.0',
    type: 'module',
    engines: { node: `>=${node}` },
    scripts: { test: 'node --test' },
  };
  if (kind === 'app') {
    return { ...base, private: true, scripts: { ...base.scripts, start: 'node src/server.js' } };
  }
  if (kind === 'lib') {
    return { ...base, license: 'MIT', exports: { '.': './src/index.js' }, files: ['src'] };
  }
  throw new TypeError(`kind deve ser "app" ou "lib" (recebido: ${kind})`);
}

const app = createPackageJson({ name: 'minha-api', kind: 'app' });
assert.equal(app.private, true);
assert.equal(app.type, 'module');
assert.equal(app.engines.node, '>=22');
assert.equal(app.scripts.start, 'node src/server.js');
assert.equal(app.exports, undefined);
const lib = createPackageJson({ name: '@org/utils', kind: 'lib', node: '20' });
assert.equal(lib.private, undefined);
assert.deepEqual(lib.exports, { '.': './src/index.js' });
assert.deepEqual(lib.files, ['src']);
assert.equal(lib.engines.node, '>=20');
assert.equal(lib.scripts.test, 'node --test');
for (const bad of ['Minha API', '', 'UPPER', '.oculto']) assert.throws(() => createPackageJson({ name: bad, kind: 'app' }), TypeError);
assert.throws(() => createPackageJson({ name: 'x', kind: 'plugin' }), TypeError);
console.log('✔ solução 01');
