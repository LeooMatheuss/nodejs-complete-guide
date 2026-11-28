/**
 * Exercício 01 — Comparando versões                 Nível 1 (fundamentos)
 *
 * Enunciado: Implemente `compareVersions(a, b)` que compara duas versões no
 *   formato "MAJOR.MINOR.PATCH" (com "v" opcional no início).
 *
 * Objetivo: Entender como versões são ordenadas (base para SemVer e engines).
 *
 * Requisitos:
 *   - Devolver -1 se a < b, 0 se iguais, 1 se a > b.
 *   - Aceitar "v22.1.0" e "22.1.0".
 *   - Lançar TypeError para formatos inválidos.
 *
 * Restrições:
 *   - Não use bibliotecas (ex.: semver).
 *   - Não compare as strings diretamente ("10" < "9" em ordem lexicográfica!).
 *
 * Resultado esperado: os testes no final passam.
 *
 * Critérios de avaliação: comparação numérica correta, validação de entrada.
 */
import assert from 'node:assert/strict';

export function compareVersions(a, b) {
  // TODO: implemente aqui
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
assert.equal(compareVersions('22.1.0', '22.1.0'), 0);
assert.equal(compareVersions('v22.1.0', '22.1.0'), 0);
assert.equal(compareVersions('10.0.0', '9.9.9'), 1);
assert.equal(compareVersions('20.11.1', '20.9.0'), 1);
assert.equal(compareVersions('18.0.0', '18.0.1'), -1);
assert.throws(() => compareVersions('22.1', '22.1.0'), TypeError);
assert.throws(() => compareVersions('abc', '1.0.0'), TypeError);
console.log('✔ exercício 01 concluído');
