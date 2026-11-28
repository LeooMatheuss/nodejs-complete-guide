/**
 * Solução 01 — Argumentos de uma CLI de conversão
 *
 * Observações:
 *   - Um valor negativo como "-273.15" começa com "-", e parseArgs o
 *     interpretaria como uma opção curta. Pela convenção POSIX, tudo o que
 *     vem depois de "--" é posicional; por isso separamos os números e os
 *     colocamos após "--" antes de chamar parseArgs.
 *   - Erros do parseArgs (opção desconhecida, valor ausente) são convertidos
 *     em TypeError para manter um contrato de erro único.
 */
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';

const UNITS = new Set(['c', 'f', 'k']);
const NUMERIC = /^-?\d+(\.\d+)?$/;

export function parseConvertArgs(argv) {
  // Move números negativos para depois de "--" para não serem lidos como flags.
  const flags = argv.filter((a) => !NUMERIC.test(a));
  const numbers = argv.filter((a) => NUMERIC.test(a));
  const nonNumericPositionals = [];

  let parsed;
  try {
    parsed = parseArgs({
      args: [...flags, '--', ...numbers],
      options: { from: { type: 'string', short: 'f' }, to: { type: 'string', short: 't' } },
      allowPositionals: true,
      strict: true,
    });
  } catch (error) {
    throw new TypeError(error.message);
  }

  const { from, to } = parsed.values;
  // Posicionais não numéricos ficaram em `flags` e o parseArgs os devolve antes de "--".
  for (const p of parsed.positionals) if (!NUMERIC.test(p)) nonNumericPositionals.push(p);

  if (!UNITS.has(from)) throw new TypeError(`--from deve ser c, f ou k (recebido: ${from})`);
  if (!UNITS.has(to)) throw new TypeError(`--to deve ser c, f ou k (recebido: ${to})`);
  if (nonNumericPositionals.length) throw new TypeError(`valor não numérico: ${nonNumericPositionals[0]}`);
  if (numbers.length !== 1) throw new TypeError(`informe exatamente um valor (recebidos: ${numbers.length})`);

  return { from, to, value: Number(numbers[0]) };
}

assert.deepEqual(parseConvertArgs(['--from', 'c', '--to', 'f', '100']), { from: 'c', to: 'f', value: 100 });
assert.deepEqual(parseConvertArgs(['-f', 'k', '-t', 'c', '-273.15']), { from: 'k', to: 'c', value: -273.15 });
assert.throws(() => parseConvertArgs(['--from', 'x', '--to', 'f', '1']), TypeError);
assert.throws(() => parseConvertArgs(['--from', 'c', '--to', 'f']), TypeError);
assert.throws(() => parseConvertArgs(['--from', 'c', '--to', 'f', 'abc']), TypeError);
assert.throws(() => parseConvertArgs(['--from', 'c', '--to', 'f', '1', '2']), TypeError);
console.log('✔ solução 01');
