/**
 * Exercício 02 — Qual versão o npm instalaria?      Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `maxSatisfying(versions, range)` que devolve a MAIOR
 *   versão da lista que satisfaz `range`, ou null.
 *
 * Objetivo: Combinar comparação SemVer com intervalos, como o npm faz ao
 *   escolher versões no registro.
 *
 * Requisitos:
 *   - range suportado: "^X.Y.Z", "~X.Y.Z", "X.Y.Z", ou vários separados por "||".
 *   - Ignorar versões com pré-lançamento (ex.: 5.0.0-beta.1) e inválidas.
 *   - Comparação numérica (10 > 9).
 *
 * Restrições:
 *   - Sem bibliotecas. Pode reaproveitar a lógica do exercício 01.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: correção, incluindo 0.x e "||".
 */
import assert from 'node:assert/strict';

export function maxSatisfying(versions, range) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const registry = ['4.17.1', '4.21.2', '5.0.0-beta.3', '5.0.0', '5.0.1', '5.1.0', '5.10.0', '5.9.9', '6.0.0', 'lixo'];
assert.equal(maxSatisfying(registry, '^5.0.0'), '5.10.0');
assert.equal(maxSatisfying(registry, '~5.0.0'), '5.0.1');
assert.equal(maxSatisfying(registry, '^4.0.0'), '4.21.2');
assert.equal(maxSatisfying(registry, '^4.0.0 || ^6.0.0'), '6.0.0');
assert.equal(maxSatisfying(registry, '5.9.9'), '5.9.9');
assert.equal(maxSatisfying(registry, '^7.0.0'), null);
assert.equal(maxSatisfying(['0.2.3', '0.2.9', '0.3.0'], '^0.2.3'), '0.2.9');
console.log('✔ exercício 02 concluído');
