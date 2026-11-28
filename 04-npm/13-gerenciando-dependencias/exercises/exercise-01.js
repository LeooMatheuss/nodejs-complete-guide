/**
 * Exercício 01 — Expandindo intervalos               Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `expandRange(range)` que converte um intervalo com
 *   ^ ou ~ em comparadores explícitos ">=A <B".
 *
 * Objetivo: Fixar as regras de ^ e ~ (inclusive para 0.x).
 *
 * Requisitos:
 *   - ^X.Y.Z com X>0     → ">=X.Y.Z <(X+1).0.0"
 *   - ^0.Y.Z com Y>0     → ">=0.Y.Z <0.(Y+1).0"
 *   - ^0.0.Z             → ">=0.0.Z <0.0.(Z+1)"
 *   - ~X.Y.Z             → ">=X.Y.Z <X.(Y+1).0"
 *   - Versão exata "X.Y.Z" → "=X.Y.Z"
 *   - Qualquer outro formato → TypeError.
 *
 * Restrições:
 *   - Sem bibliotecas (semver).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: casos 0.x corretos.
 */
import assert from 'node:assert/strict';

export function expandRange(range) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
assert.equal(expandRange('^5.1.0'), '>=5.1.0 <6.0.0');
assert.equal(expandRange('^0.4.2'), '>=0.4.2 <0.5.0');
assert.equal(expandRange('^0.0.3'), '>=0.0.3 <0.0.4');
assert.equal(expandRange('~1.2.3'), '>=1.2.3 <1.3.0');
assert.equal(expandRange('~0.0.1'), '>=0.0.1 <0.1.0');
assert.equal(expandRange('2.0.1'), '=2.0.1');
for (const bad of ['^1.2', '>=1.0.0', 'latest', '']) assert.throws(() => expandRange(bad), TypeError);
console.log('✔ exercício 01 concluído');
