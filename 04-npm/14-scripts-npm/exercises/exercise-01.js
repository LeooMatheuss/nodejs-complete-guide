/**
 * Exercício 01 — Planejando a execução de um script  Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `planScript(scripts, name, args = [])` que devolve a
 *   lista de etapas que `npm run <name> -- <args>` executaria:
 *   [{ event, command }]
 *
 * Objetivo: Fixar a semântica de pre/post e de argumentos.
 *
 * Requisitos:
 *   - Ordem: pre<name>, <name>, post<name> (apenas os que existem).
 *   - args são anexados (separados por espaço) SOMENTE ao script principal.
 *   - Argumentos com espaço devem ser envolvidos em aspas duplas.
 *   - Script inexistente → Error com code 'ENOSCRIPT' e a lista de
 *     scripts disponíveis na mensagem.
 *   - Não expandir hooks recursivamente (prepre<name> não é executado).
 *
 * Restrições:
 *   - Função pura (não executa nada).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: ordem, argumentos e mensagens de erro.
 */
import assert from 'node:assert/strict';

export function planScript(scripts, name, args = []) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const scripts = {
  prebuild: 'node clean.js',
  build: 'node build.js',
  postbuild: 'node verify.js',
  test: 'node --test',
  preprebuild: 'echo nunca',
};
assert.deepEqual(planScript(scripts, 'build'), [
  { event: 'prebuild', command: 'node clean.js' },
  { event: 'build', command: 'node build.js' },
  { event: 'postbuild', command: 'node verify.js' },
]);
assert.deepEqual(planScript(scripts, 'test', ['--test-name-pattern', 'users api']), [
  { event: 'test', command: 'node --test --test-name-pattern "users api"' },
]);
assert.throws(() => planScript(scripts, 'deploy'), (e) => e.code === 'ENOSCRIPT' && /build/.test(e.message));
console.log('✔ exercício 01 concluído');
