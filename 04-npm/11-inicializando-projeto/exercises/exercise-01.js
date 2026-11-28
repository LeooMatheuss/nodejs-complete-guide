/**
 * Exercício 01 — Gerador de package.json            Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `createPackageJson({ name, kind, node = '22' })`
 *   onde kind é 'app' ou 'lib', devolvendo um objeto package.json.
 *
 * Objetivo: Aplicar as boas práticas de inicialização.
 *
 * Requisitos:
 *   - Comum: name, version '0.1.0', type 'module', engines.node '>=<node>',
 *     scripts.test 'node --test'.
 *   - app: private true, scripts.start 'node src/server.js', SEM exports/files.
 *   - lib: sem private, exports { '.': './src/index.js' }, files ['src'],
 *     license 'MIT'.
 *   - name inválido (maiúsculas, espaços, vazio) → TypeError.
 *   - kind desconhecido → TypeError.
 *
 * Restrições:
 *   - Função pura (sem I/O).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: campos corretos por tipo de projeto, validação.
 */
import assert from 'node:assert/strict';

export function createPackageJson({ name, kind, node = '22' }) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
console.log('✔ exercício 01 concluído');
