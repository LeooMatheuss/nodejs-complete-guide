/**
 * Exercício 01 — Argumentos de uma CLI de conversão   Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `parseConvertArgs(argv)` para uma CLI que converte
 *   temperaturas: `convert --from c --to f 100`.
 *
 * Objetivo: Usar util.parseArgs com opções e argumentos posicionais.
 *
 * Requisitos:
 *   - Opções --from/-f e --to/-t, valores aceitos: "c", "f", "k".
 *   - Exatamente um argumento posicional numérico (o valor).
 *   - Devolver { from, to, value } com value do tipo number.
 *   - Entrada inválida → lançar TypeError com mensagem descritiva.
 *
 * Restrições:
 *   - Use util.parseArgs (sem bibliotecas).
 *   - A função recebe `argv` (array) por parâmetro; não leia process.argv.
 *
 * Dica: valores negativos ("-273.15") parecem flags para o parseArgs.
 *   Pesquise o significado de "--" em linhas de comando POSIX.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: validação completa, mensagens claras, sem efeitos colaterais.
 */
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';

export function parseConvertArgs(argv) {
  // TODO: implemente aqui (dica: parseArgs({ args: argv, ... }))
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
assert.deepEqual(parseConvertArgs(['--from', 'c', '--to', 'f', '100']), { from: 'c', to: 'f', value: 100 });
assert.deepEqual(parseConvertArgs(['-f', 'k', '-t', 'c', '-273.15']), { from: 'k', to: 'c', value: -273.15 });
assert.throws(() => parseConvertArgs(['--from', 'x', '--to', 'f', '1']), TypeError);
assert.throws(() => parseConvertArgs(['--from', 'c', '--to', 'f']), TypeError);
assert.throws(() => parseConvertArgs(['--from', 'c', '--to', 'f', 'abc']), TypeError);
assert.throws(() => parseConvertArgs(['--from', 'c', '--to', 'f', '1', '2']), TypeError);
console.log('✔ exercício 01 concluído');
