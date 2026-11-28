/**
 * Exercício 01 — npm version                        Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `bumpVersion(version, type, preid = 'beta')` com o
 *   mesmo comportamento de `npm version <type>` para:
 *   'patch' | 'minor' | 'major' | 'prerelease' | 'premajor' | 'preminor' | 'prepatch'
 *
 * Objetivo: Dominar as regras de incremento SemVer, inclusive pré-lançamentos.
 *
 * Requisitos:
 *   - patch:  1.2.3 → 1.2.4;   1.2.4-beta.0 → 1.2.4 (finaliza o pré-lançamento)
 *   - minor:  1.2.3 → 1.3.0;   1.3.0-beta.1 → 1.3.0
 *   - major:  1.2.3 → 2.0.0;   2.0.0-rc.0  → 2.0.0
 *   - prerelease: 1.2.3 → 1.2.4-beta.0; 1.2.4-beta.0 → 1.2.4-beta.1
 *   - premajor/preminor/prepatch: incrementa e adiciona -<preid>.0
 *   - Versão inválida ou tipo desconhecido → TypeError.
 *
 * Restrições:
 *   - Sem bibliotecas.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: regras de finalização de pré-lançamento corretas.
 */
import assert from 'node:assert/strict';

export function bumpVersion(version, type, preid = 'beta') {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const cases = [
  ['1.2.3', 'patch', '1.2.4'],
  ['1.2.4-beta.0', 'patch', '1.2.4'],
  ['1.2.3', 'minor', '1.3.0'],
  ['1.3.0-beta.1', 'minor', '1.3.0'],
  ['1.2.3', 'major', '2.0.0'],
  ['2.0.0-rc.0', 'major', '2.0.0'],
  ['1.2.3', 'prerelease', '1.2.4-beta.0'],
  ['1.2.4-beta.0', 'prerelease', '1.2.4-beta.1'],
  ['1.2.3', 'premajor', '2.0.0-beta.0'],
  ['1.2.3', 'preminor', '1.3.0-beta.0'],
  ['1.2.3', 'prepatch', '1.2.4-beta.0'],
];
for (const [from, type, expected] of cases) assert.equal(bumpVersion(from, type), expected, `${from} ${type}`);
assert.equal(bumpVersion('3.0.0', 'premajor', 'rc'), '4.0.0-rc.0');
assert.throws(() => bumpVersion('1.2', 'patch'), TypeError);
assert.throws(() => bumpVersion('1.2.3', 'mega'), TypeError);
console.log('✔ exercício 01 concluído');
