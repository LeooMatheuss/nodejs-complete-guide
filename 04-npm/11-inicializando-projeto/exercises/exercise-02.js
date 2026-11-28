/**
 * Exercício 02 — exports com curingas               Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `resolveSubpath(exportsField, subpath, conditions)`
 *   suportando:
 *   - string única (equivale a { ".": string });
 *   - subpaths exatos ("./utils");
 *   - subpaths com curinga: "./features/*": "./dist/features/*.js";
 *   - objetos de condições (ordem das chaves = prioridade; "default" curinga);
 *   - valor null = subpath explicitamente bloqueado.
 *
 * Objetivo: Entender o algoritmo de resolução de pacotes do Node.
 *
 * Requisitos:
 *   - Subpath exato tem prioridade sobre curinga.
 *   - Não encontrado ou null → erro com code 'ERR_PACKAGE_PATH_NOT_EXPORTED'.
 *
 * Restrições:
 *   - Função pura. Não precisa suportar arrays de fallback.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: precedência correta e substituição do curinga.
 */
import assert from 'node:assert/strict';

export function resolveSubpath(exportsField, subpath, conditions = ['import', 'node']) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
console.log('✔ exercício 02 concluído');
