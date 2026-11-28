/**
 * Exercício 01 — Relatório do runtime            Nível 1 (fundamentos)
 *
 * Enunciado: Implemente `getRuntimeReport()` que devolve um objeto com
 *   informações do ambiente em que o código está rodando.
 *
 * Objetivo: Praticar a leitura do objeto global `process` e entender quais
 *   componentes compõem o runtime.
 *
 * Requisitos:
 *   - Devolver { node, v8, platform, isLts, majorVersion }.
 *   - `node` e `v8` são strings de versão (ex.: "22.11.0").
 *   - `isLts` é boolean (true quando process.release.lts existe).
 *   - `majorVersion` é number (ex.: 22).
 *
 * Restrições:
 *   - Não use dependências externas.
 *   - Não use child_process para chamar `node -v`.
 *
 * Resultado esperado: os testes no final do arquivo passam e imprimem "✔".
 *
 * Critérios de avaliação: tipos corretos, uso de process.versions e
 *   process.release, código legível.
 */
import assert from 'node:assert/strict';

export function getRuntimeReport() {
  // TODO: implemente aqui
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const report = getRuntimeReport();
assert.equal(typeof report.node, 'string');
assert.match(report.node, /^\d+\.\d+\.\d+$/);
assert.equal(typeof report.v8, 'string');
assert.equal(report.platform, process.platform);
assert.equal(typeof report.isLts, 'boolean');
assert.equal(report.majorVersion, Number(process.versions.node.split('.')[0]));
console.log('✔ exercício 01 concluído', report);
