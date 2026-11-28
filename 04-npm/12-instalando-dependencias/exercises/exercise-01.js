/**
 * Exercício 01 — Caminhos de busca em node_modules  Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `nodeModulesPaths(fromDir)` que devolve a lista de
 *   diretórios node_modules que o Node consultaria, do mais próximo à raiz.
 *
 * Objetivo: Entender o algoritmo de resolução de pacotes.
 *
 * Requisitos:
 *   - Use path.posix (os testes usam caminhos POSIX).
 *   - Não gerar ".../node_modules/node_modules" (se um segmento já for
 *     node_modules, pule a adição para esse nível).
 *   - Incluir "/node_modules" na raiz.
 *
 * Restrições:
 *   - Sem require.resolve.paths (implemente a lógica).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: ordem correta e tratamento de node_modules aninhado.
 */
import assert from 'node:assert/strict';
import path from 'node:path';

export function nodeModulesPaths(fromDir) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
console.log('✔ exercício 01 concluído');
