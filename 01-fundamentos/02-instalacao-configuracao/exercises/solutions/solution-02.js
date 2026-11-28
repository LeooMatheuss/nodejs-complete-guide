/**
 * Solução 02 — Parser de .env
 *
 * Decisões:
 *   - indexOf('=') pega apenas o PRIMEIRO "=", preservando os demais no valor.
 *   - Regex de chave compatível com identificadores de variáveis de ambiente.
 *   - Limitação consciente: não trata valores multilinha nem escapes (\n),
 *     que util.parseEnv suporta.
 */
import assert from 'node:assert/strict';

const KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;

export function parseDotEnv(text) {
  const result = {};
  text.split(/\r?\n/).forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#')) return;

    const eq = line.indexOf('=');
    if (eq === -1) throw new SyntaxError(`.env inválido na linha ${index + 1}: falta "="`);

    const key = line.slice(0, eq).trim();
    if (!KEY.test(key)) throw new SyntaxError(`.env inválido na linha ${index + 1}: chave "${key}"`);

    let value = line.slice(eq + 1).trim();
    const quoted = /^(['"])(.*)\1$/.exec(value);
    if (quoted) value = quoted[2];
    result[key] = value;
  });
  return result;
}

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
console.log('✔ solução 02');
