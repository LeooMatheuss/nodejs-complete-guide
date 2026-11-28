// Executa todas as verificações em sequência e, com --report, grava
// VALIDATION_REPORT.md com o resultado e as estatísticas do repositório.
import { execFile } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, walk } from './lib.js';
import { lessonPaths } from './curriculum.js';

const checks = [
  ['Estrutura', ['scripts/validate-structure.js']],
  ['Links relativos', ['scripts/check-links.js']],
  ['Sintaxe', ['scripts/check-syntax.js']],
  ['Exercícios', ['scripts/validate-exercises.js']],
  ['Exemplos e soluções', ['scripts/run-examples.js']],
  ['Testes', ['--test', '06-projetos-praticos/**/test/*.test.js', '04-npm/15-publicando-pacotes/examples/my-lib/test/*.test.js', 'scripts/**/*.test.js']],
];

// Com --network, também verifica links externos e executa exemplos que dependem de rede.
if (process.argv.includes('--network')) {
  checks.splice(4, 1, ['Exemplos e soluções (com rede)', ['scripts/run-examples.js', '--network']]);
  checks.push(['Links externos', ['scripts/check-external-links.js']]);
}

const run = (args) =>
  new Promise((resolve) =>
    execFile(process.execPath, args, { cwd: ROOT, timeout: 300_000, maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) =>
      resolve({ ok: !error, output: `${stdout}${stderr}`.trim() }),
    ),
  );

const results = [];
for (const [name, args] of checks) {
  const r = await run(args);
  results.push({ name, ...r });
  console.log(`${r.ok ? '✔' : '✖'} ${name}`);
  if (!r.ok || process.argv.includes('--verbose')) console.log(r.output.replace(/^/gm, '    '));
}

if (process.argv.includes('--report')) {
  const all = await walk(ROOT);
  const js = all.filter((f) => /\.(c|m)?js$/.test(f));
  const md = all.filter((f) => f.endsWith('.md'));
  const examples = all.filter((f) => /[/\\]examples[/\\].+\.(c|m)?js$/.test(f));
  const exercises = all.filter((f) => /exercise-\d+\.(c|m)?js$/.test(f));
  const solutions = all.filter((f) => /solution-\d+\.(c|m)?js$/.test(f));
  const dirs = new Set(all.map((f) => path.dirname(f)).flatMap((d) => d.split(path.sep).map((_, i, a) => a.slice(0, i + 1).join('/'))));
  const testSummary = results.find((r) => r.name === 'Testes').output.match(/^# (tests|pass|fail) \d+$/gm)?.join(' · ') ?? '';

  const report = `# Relatório de validação

> Gerado automaticamente por \`npm run report${process.argv.includes('--network') ? ' -- --network' : ''}\` em ${new Date().toISOString()} com Node.js ${process.version} (${process.platform}).

## Resultado das verificações

| Verificação | Resultado |
|---|---|
${results.map((r) => `| ${r.name} | ${r.ok ? '✔ aprovado' : '✖ reprovado'} |`).join('\n')}

## Estatísticas

| Item | Quantidade |
|---|---|
| Diretórios (excluindo node_modules/.git) | ${dirs.size} |
| Arquivos versionáveis | ${all.length} |
| Arquivos Markdown | ${md.length} |
| Arquivos JavaScript | ${js.length} |
| Aulas | ${lessonPaths().length} |
| Arquivos JavaScript em examples/ | ${examples.length} |
| Exercícios | ${exercises.length} |
| Soluções | ${solutions.length} |

Testes dos projetos: ${testSummary || 'ver saída abaixo'}

## Saída detalhada

${results.map((r) => `### ${r.name}\n\n\`\`\`text\n${r.output.split('\n').slice(-40).join('\n')}\n\`\`\``).join('\n\n')}
`;
  await writeFile(path.join(ROOT, 'VALIDATION_REPORT.md'), report);
  console.log('\nRelatório gravado em VALIDATION_REPORT.md');
}

process.exitCode = results.every((r) => r.ok) ? 0 : 1;
