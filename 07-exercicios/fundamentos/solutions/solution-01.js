/**
 * Solução — Integrador de fundamentos
 *
 * - \p{L}\p{N} (flag u) reconhece letras acentuadas e de outros alfabetos.
 * - [...text].length conta code points (emoji = 1), diferente de text.length.
 * - runCli recebe readFile/stdout/stderr: testável sem disco nem processo real.
 *   O arquivo de entrada real (bin) seria apenas:
 *     process.exitCode = await runCli(process.argv.slice(2), { readFile: (p) => fs.readFile(p, 'utf8'), stdout: process.stdout, stderr: process.stderr });
 */
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';

export function analyzeText(text, { top = 3, minLength = 1 } = {}) {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const counts = new Map();
  for (const word of words) if ([...word].length >= minLength) counts.set(word, (counts.get(word) ?? 0) + 1);
  const topWords = [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR'))
    .slice(0, top)
    .map(([word, count]) => ({ word, count }));
  const lines = text === '' ? 0 : text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
  return { lines, words: words.length, chars: [...text].length, topWords };
}

const USAGE = 'uso: textstats <arquivo> [--top N] [--json]\n';

export async function runCli(argv, { readFile, stdout, stderr }) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, options: { top: { type: 'string', default: '3' }, json: { type: 'boolean', default: false } }, allowPositionals: true, strict: true });
  } catch (error) {
    stderr.write(`${error.message}\n${USAGE}`);
    return 2;
  }
  const [file] = parsed.positionals;
  const top = Number(parsed.values.top);
  if (!file || !Number.isInteger(top) || top < 1) {
    stderr.write(USAGE);
    return 2;
  }
  let text;
  try {
    text = await readFile(file);
  } catch (error) {
    stderr.write(error.code === 'ENOENT' ? `arquivo não encontrado: ${file}\n` : `erro ao ler ${file}: ${error.message}\n`);
    return 1;
  }
  const stats = analyzeText(text, { top });
  if (parsed.values.json) stdout.write(`${JSON.stringify(stats)}\n`);
  else {
    stdout.write(`linhas: ${stats.lines}\npalavras: ${stats.words}\ncaracteres: ${stats.chars}\n`);
    for (const { word, count } of stats.topWords) stdout.write(`  ${word}: ${count}\n`);
  }
  return 0;
}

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
console.log('✔ solução do integrador de fundamentos');
