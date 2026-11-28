/**
 * Exercício 01 — Mapeando caminhos de build        Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente:
 *   - changeExtension(filePath, newExt): troca a extensão ('.ts' → '.js').
 *   - toDistPath(srcRoot, distRoot, filePath, newExt): converte um arquivo de
 *     srcRoot para o caminho equivalente em distRoot, trocando a extensão.
 *
 * Objetivo: Combinar relative, join, parse e format.
 *
 * Requisitos:
 *   - newExt pode vir com ou sem ponto ('js' ou '.js').
 *   - Arquivos sem extensão ganham a nova extensão.
 *   - Use path.posix (para resultados previsíveis no teste).
 *   - toDistPath lança Error se filePath não estiver dentro de srcRoot.
 *
 * Restrições:
 *   - Não use replace() em strings de caminho para trocar a extensão.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: uso das funções do módulo path, casos de borda.
 */
import assert from 'node:assert/strict';
import path from 'node:path';

export function changeExtension(filePath, newExt) {
  // TODO
  throw new Error('Não implementado');
}

export function toDistPath(srcRoot, distRoot, filePath, newExt) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
assert.equal(changeExtension('/app/src/index.ts', '.js'), '/app/src/index.js');
assert.equal(changeExtension('src/util.test.ts', 'js'), 'src/util.test.js');
assert.equal(changeExtension('Makefile', '.bak'), 'Makefile.bak');
assert.equal(toDistPath('/app/src', '/app/dist', '/app/src/api/users.ts', '.js'), '/app/dist/api/users.js');
assert.throws(() => toDistPath('/app/src', '/app/dist', '/app/other/x.ts', '.js'));
console.log('✔ exercício 01 concluído');
