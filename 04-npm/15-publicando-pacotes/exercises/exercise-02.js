/**
 * Exercício 02 — Regras do campo "files"            Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `selectPublishedFiles(allFiles, pkg)` que, dada a lista
 *   de arquivos do projeto (caminhos POSIX relativos) e o package.json, devolve
 *   (ordenada) a lista de arquivos que entrariam no pacote.
 *
 * Objetivo: Entender exatamente o que é publicado.
 *
 * Requisitos (modelo simplificado das regras do npm):
 *   - Sempre incluir: package.json, README* e LICENSE* (ou LICENCE*) na raiz
 *     (qualquer extensão, sem diferenciar maiúsculas), e os arquivos de
 *     `main` e de `bin` (string ou objeto).
 *   - Se `files` existir: incluir arquivos que sejam exatamente uma entrada
 *     ou estejam dentro de um diretório listado (ex.: "src" inclui "src/a.js").
 *   - Se `files` NÃO existir: incluir tudo.
 *   - Sempre excluir: node_modules/**, .git/**, .npmrc, package-lock.json,
 *     e arquivos .env (".env" e ".env.*").
 *
 * Restrições:
 *   - Sem bibliotecas de glob (não é preciso suportar curingas em files).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: inclusões obrigatórias e exclusões de segurança.
 */
import assert from 'node:assert/strict';

export function selectPublishedFiles(allFiles, pkg) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const all = [
  'package.json', 'package-lock.json', 'README.md', 'LICENSE', 'CHANGELOG.md', '.npmrc', '.env', '.env.local',
  'src/index.js', 'src/utils/date.js', 'srcs/other.js', 'bin/cli.js', 'test/index.test.js', 'node_modules/x/index.js',
  '.git/config', 'docs/guide.md',
];
assert.deepEqual(selectPublishedFiles(all, { files: ['src'], bin: { tool: './bin/cli.js' } }), [
  'LICENSE', 'README.md', 'bin/cli.js', 'package.json', 'src/index.js', 'src/utils/date.js',
]);
assert.deepEqual(selectPublishedFiles(all, {}), [
  'CHANGELOG.md', 'LICENSE', 'README.md', 'bin/cli.js', 'docs/guide.md', 'package.json',
  'src/index.js', 'src/utils/date.js', 'srcs/other.js', 'test/index.test.js',
]);
assert.deepEqual(selectPublishedFiles(all, { files: ['docs/guide.md'], main: 'src/index.js' }), [
  'LICENSE', 'README.md', 'docs/guide.md', 'package.json', 'src/index.js',
]);
console.log('✔ exercício 02 concluído');
