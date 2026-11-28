// Executa `node --check` em todos os arquivos JavaScript do repositório,
// detectando erros de sintaxe sem executar o código.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { ROOT, walk, printResult } from './lib.js';

const run = promisify(execFile);
const files = await walk(ROOT, (f) => /\.(c|m)?js$/.test(f));
const errors = [];

await Promise.all(
  files.map(async (rel) => {
    try {
      await run(process.execPath, ['--check', path.join(ROOT, rel)]);
    } catch (e) {
      errors.push(`${rel}\n${e.stderr.trim()}`);
    }
  }),
);

console.log(`  ${files.length} arquivos JavaScript verificados`);
process.exitCode = printResult('Sintaxe', errors) ? 0 : 1;
