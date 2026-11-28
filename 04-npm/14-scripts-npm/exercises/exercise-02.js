/**
 * Exercício 02 — Variáveis npm_package_*            Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `packageEnv(pkg)` que gera um objeto de variáveis de
 *   ambiente no estilo do npm a partir de um package.json:
 *   - campos de primeiro nível com valor string/number/boolean viram
 *     npm_package_<campo> (ex.: npm_package_version = "1.2.0");
 *   - objetos aninhados são achatados com "_" (engines.node →
 *     npm_package_engines_node);
 *   - arrays usam o índice (keywords[0] → npm_package_keywords_0);
 *   - caracteres que não são [A-Za-z0-9_] no nome viram "_"
 *     (scripts["test:unit"] → npm_package_scripts_test_unit);
 *   - todos os valores são strings.
 *
 * Objetivo: Trabalhar com recursão e entender a interface entre npm e scripts.
 *
 * Requisitos: conforme acima; valores null/undefined são omitidos.
 *
 * Restrições:
 *   - Função pura. (O npm moderno injeta só alguns desses campos — este
 *     exercício modela o comportamento clássico, mais completo.)
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: recursão correta e normalização dos nomes.
 */
import assert from 'node:assert/strict';

export function packageEnv(pkg) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const env = packageEnv({
  name: '@org/app',
  version: '1.2.0',
  private: true,
  engines: { node: '>=22' },
  keywords: ['api', 'node'],
  scripts: { 'test:unit': 'node --test' },
  config: { port: 8080, empty: null },
});
assert.equal(env.npm_package_name, '@org/app');
assert.equal(env.npm_package_version, '1.2.0');
assert.equal(env.npm_package_private, 'true');
assert.equal(env.npm_package_engines_node, '>=22');
assert.equal(env.npm_package_keywords_1, 'node');
assert.equal(env.npm_package_scripts_test_unit, 'node --test');
assert.equal(env.npm_package_config_port, '8080');
assert.equal('npm_package_config_empty' in env, false);
assert.ok(Object.values(env).every((v) => typeof v === 'string'));
console.log('✔ exercício 02 concluído');
