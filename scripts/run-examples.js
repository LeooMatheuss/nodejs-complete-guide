// Executa todos os exemplos e todas as soluções de exercícios, um processo
// por arquivo, com tempo limite. Cada arquivo deve terminar com código 0.
//
// Marcadores reconhecidos na primeira linhas do arquivo:
//   // @requires-network   → só executa com a flag --network
//   // @skip-run           → nunca executado automaticamente (ex.: servidor contínuo)
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, walk, printResult } from './lib.js';

const withNetwork = process.argv.includes('--network');
const verbose = process.argv.includes('--verbose');
const filter = process.argv.find((a) => !a.startsWith('--') && a !== process.argv[0] && a !== process.argv[1]);
const TIMEOUT_MS = 20_000;

const files = (await walk(ROOT, (f) => /[/\\](examples|solutions)[/\\][^/\\]+\.(c|m)?js$/.test(f))).filter(
  (f) => !filter || f.includes(filter),
);

const errors = [];
const warnings = [];
let passed = 0;

function runFile(abs) {
  return new Promise((resolve) => {
    const started = performance.now();
    execFile(
      process.execPath,
      [abs],
      { cwd: path.dirname(abs), timeout: TIMEOUT_MS, env: { ...process.env, NODE_ENV: 'test', CI_RUN: '1' } },
      (error, stdout, stderr) => resolve({ error, stdout, stderr, ms: Math.round(performance.now() - started) }),
    );
  });
}

// Executa em lotes para não sobrecarregar a máquina, mas sem serializar tudo.
const BATCH = 6;
for (let i = 0; i < files.length; i += BATCH) {
  await Promise.all(
    files.slice(i, i + BATCH).map(async (rel) => {
      const abs = path.join(ROOT, rel);
      const head = (await readFile(abs, 'utf8')).split('\n').slice(0, 5).join('\n');
      if (head.includes('@skip-run')) return warnings.push(`ignorado (@skip-run): ${rel}`);
      if (head.includes('@requires-network') && !withNetwork) return warnings.push(`ignorado (requer rede): ${rel}`);
      const { error, stdout, stderr, ms } = await runFile(abs);
      if (error) {
        const reason = error.killed ? `tempo limite de ${TIMEOUT_MS}ms excedido` : `código ${error.code}`;
        errors.push(`${rel} (${reason})\n${(stderr || stdout).trim().split('\n').slice(-8).join('\n')}`);
      } else {
        passed++;
        if (verbose) console.log(`  ✔ ${rel} (${ms}ms)`);
      }
    }),
  );
}

console.log(`  ${passed}/${files.length} arquivos executados com sucesso`);
process.exitCode = printResult('Execução de exemplos e soluções', errors, verbose ? warnings : []) ? 0 : 1;
if (!verbose && warnings.length) console.log(`  (${warnings.length} arquivo(s) ignorado(s); use --verbose para detalhes)`);
