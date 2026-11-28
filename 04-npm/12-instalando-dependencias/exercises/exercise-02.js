/**
 * Exercício 02 — "npm explain" simplificado        Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `whyInstalled(lock, name)` que, a partir de um
 *   package-lock (formato v3, campo `packages`), devolve todas as cadeias de
 *   dependência que levam da raiz até `name`, como arrays de nomes.
 *
 * Objetivo: Navegar no grafo de dependências.
 *
 * Requisitos:
 *   - Cadeias começam no nome do projeto (packages[""].name).
 *   - Considerar dependencies e devDependencies da raiz; para os demais
 *     pacotes, apenas dependencies.
 *   - Resolver cada dependência como o Node: procurar primeiro em
 *     node_modules aninhado do pacote, depois subindo até a raiz.
 *   - Ordenar as cadeias alfabeticamente (join(' > ')).
 *   - Evitar laços infinitos em dependências circulares.
 *
 * Restrições:
 *   - Função pura.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: resolução aninhada correta e ciclos tratados.
 */
import assert from 'node:assert/strict';

export function whyInstalled(lock, name) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const lock = {
  lockfileVersion: 3,
  packages: {
    '': { name: 'app', dependencies: { express: '^5', axios: '^1' }, devDependencies: { jest: '^29' } },
    'node_modules/express': { version: '5.1.0', dependencies: { debug: '^4', 'body-parser': '^2' } },
    'node_modules/body-parser': { version: '2.2.0', dependencies: { debug: '^4' } },
    'node_modules/debug': { version: '4.4.0', dependencies: { ms: '^2' } },
    'node_modules/ms': { version: '2.1.3' },
    'node_modules/axios': { version: '1.7.0', dependencies: { 'follow-redirects': '^1' } },
    'node_modules/follow-redirects': { version: '1.15.0', dependencies: { debug: '^3' } },
    'node_modules/follow-redirects/node_modules/debug': { version: '3.2.7', dependencies: { ms: '^2', 'follow-redirects': '^1' } },
    'node_modules/jest': { version: '29.7.0', dev: true },
  },
};
assert.deepEqual(whyInstalled(lock, 'debug'), [
  'app > axios > follow-redirects > debug',
  'app > express > body-parser > debug',
  'app > express > debug',
]);
assert.deepEqual(whyInstalled(lock, 'jest'), ['app > jest']);
assert.equal(whyInstalled(lock, 'ms').length, 3); // via express>debug, express>body-parser>debug e follow-redirects>debug@3
assert.deepEqual(whyInstalled(lock, 'inexistente'), []);
console.log('✔ exercício 02 concluído');
