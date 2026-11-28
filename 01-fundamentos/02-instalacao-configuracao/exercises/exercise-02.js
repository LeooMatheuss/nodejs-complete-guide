/**
 * Exercício 02 — Seu próprio parser de .env      Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `parseDotEnv(text)` que transforma o conteúdo de um
 *   arquivo .env em um objeto.
 *
 * Objetivo: Entender o formato .env e os cuidados ao tratar texto de entrada.
 *
 * Requisitos:
 *   - Ignorar linhas vazias e linhas que começam com "#".
 *   - Formato CHAVE=valor; espaços ao redor da chave e do valor são removidos.
 *   - Valores entre aspas simples ou duplas têm as aspas removidas.
 *   - O valor pode conter "=" (ex.: TOKEN=abc=def → "abc=def").
 *   - Chaves válidas: letras, números e "_", não iniciando por número.
 *   - Linha inválida → lançar SyntaxError com o número da linha na mensagem.
 *
 * Restrições:
 *   - Não use util.parseEnv nem bibliotecas.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: todos os casos de borda tratados; mensagens de erro úteis.
 */
import assert from 'node:assert/strict';

export function parseDotEnv(text) {
  // TODO: implemente aqui
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const sample = `
# comentário
APP_NAME="Meu App"
PORT = 3000
TOKEN=abc=def
GREETING='olá mundo'
EMPTY=
`;
assert.deepEqual(parseDotEnv(sample), {
  APP_NAME: 'Meu App',
  PORT: '3000',
  TOKEN: 'abc=def',
  GREETING: 'olá mundo',
  EMPTY: '',
});
assert.throws(() => parseDotEnv('OK=1\nsem_igual'), { name: 'SyntaxError', message: /linha 2/ });
assert.throws(() => parseDotEnv('1INVALID=x'), SyntaxError);
console.log('✔ exercício 02 concluído');
