/**
 * Integrador — Fundamentos: núcleo da CLI "textstats"   Nível 3/4
 *
 * Enunciado: Implemente duas funções:
 *   1. analyzeText(text, { top = 3, minLength = 1 }) → {
 *        lines, words, chars, topWords: [{ word, count }] }
 *      - lines: número de linhas (texto vazio = 0; "a\nb" = 2; "a\n" = 1)
 *      - words: palavras = sequências de letras/números (Unicode), em minúsculas
 *      - chars: caracteres Unicode reais (emoji conta 1)
 *      - topWords: as `top` palavras mais frequentes com tamanho ≥ minLength,
 *        empate desempatado por ordem alfabética (localeCompare 'pt-BR')
 *   2. runCli(argv, { readFile, stdout, stderr }) → Promise<exitCode>
 *      - uso: textstats <arquivo> [--top N] [--json]
 *      - sem arquivo ou opção inválida → escreve ajuda em stderr, retorna 2
 *      - arquivo inexistente → mensagem em stderr, retorna 1
 *      - sucesso: escreve o resultado (texto ou JSON) em stdout, retorna 0
 *
 * Objetivo: Separar lógica pura da camada de entrada/saída e aplicar
 *   util.parseArgs, tratamento de erros por código e códigos de saída.
 *
 * Requisitos:
 *   - runCli recebe dependências injetadas (não use process.* nem fs diretamente).
 *   - --top deve ser inteiro ≥ 1.
 *
 * Restrições:
 *   - Somente módulos nativos.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: correção com Unicode, injeção de dependências,
 *   códigos de saída corretos.
 */
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';

export function analyzeText(text, { top = 3, minLength = 1 } = {}) {
  // TODO
  throw new Error('Não implementado');
}

export async function runCli(argv, { readFile, stdout, stderr }) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const sample = 'Node é rápido.\nNode é leve 🚀\nnode, NODE!';
const stats = analyzeText(sample, { top: 2 });
assert.equal(stats.lines, 3);
assert.equal(stats.words, 8);
assert.equal(stats.chars, [...sample].length);
assert.deepEqual(stats.topWords, [{ word: 'node', count: 4 }, { word: 'é', count: 2 }]);
assert.deepEqual(analyzeText(''), { lines: 0, words: 0, chars: 0, topWords: [] });
assert.equal(analyzeText('a\n').lines, 1);
assert.deepEqual(analyzeText('aa b aa b c', { minLength: 2 }).topWords, [{ word: 'aa', count: 2 }]);

const out = [];
const err = [];
const io = {
  readFile: async (p) => {
    if (p === 'texto.txt') return sample;
    throw Object.assign(new Error('não existe'), { code: 'ENOENT' });
  },
  stdout: { write: (s) => out.push(s) },
  stderr: { write: (s) => err.push(s) },
};
assert.equal(await runCli(['texto.txt', '--json', '--top', '1'], io), 0);
assert.deepEqual(JSON.parse(out.join('')).topWords, [{ word: 'node', count: 4 }]);
assert.equal(await runCli([], io), 2);
assert.equal(await runCli(['texto.txt', '--top', '0'], io), 2);
assert.equal(await runCli(['texto.txt', '--bogus'], io), 2);
assert.equal(await runCli(['nao-existe.txt'], io), 1);
assert.ok(err.join('').length > 0);
console.log('✔ integrador de fundamentos concluído');
