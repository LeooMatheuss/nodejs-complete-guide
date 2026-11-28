/**
 * Exemplo 03 (avançado) — Executor paralelo com saída prefixada.
 *
 * Roda vários scripts do demo-project ao mesmo tempo (como `concurrently`):
 *   - prefixa cada linha com o nome da tarefa (com cor, via util.styleText);
 *   - modo "falha rápida": se uma tarefa falhar, encerra as demais.
 *
 * Detalhe importante: com `shell: true`, child.kill() mata o SHELL, e o
 * processo neto (node) pode continuar rodando órfão. Por isso aqui dividimos
 * o comando em argumentos e executamos o programa diretamente (sem shell).
 * A divisão por espaços é simplificada: serve para os comandos deste exemplo,
 * não para aspas ou operadores de shell (&&, |). Ferramentas como
 * `concurrently` resolvem isso matando a árvore de processos inteira.
 */
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { once } from 'node:events';
import { styleText } from 'node:util';
import path from 'node:path';

const projectDir = path.join(import.meta.dirname, 'demo-project');
const pkg = JSON.parse(await readFile(path.join(projectDir, 'package.json'), 'utf8'));
const COLORS = ['cyan', 'magenta', 'yellow', 'green', 'blue'];

async function runParallel(names, { failFast = true } = {}) {
  const width = Math.max(...names.map((n) => n.length));
  const children = names.map((name, i) => {
    const [program, ...args] = pkg.scripts[name].split(/\s+/);
    const executable = program === 'node' ? process.execPath : program;
    const child = spawn(executable, args, { cwd: projectDir, env: { ...process.env, npm_lifecycle_event: name } });
    const prefix = styleText(COLORS[i % COLORS.length], `[${name.padEnd(width)}]`);
    for (const stream of [child.stdout, child.stderr]) {
      createInterface({ input: stream }).on('line', (line) => console.log(`${prefix} ${line}`));
    }
    return { name, child };
  });

  const results = await Promise.all(
    children.map(async ({ name, child }) => {
      const [code, signal] = await once(child, 'exit');
      if (code !== 0 && failFast) {
        for (const other of children) if (other.child.exitCode === null) other.child.kill('SIGTERM');
      }
      return { name, code, signal };
    }),
  );
  return results;
}

console.log('=== lint + typecheck + test em paralelo ===');
let t = performance.now();
let results = await runParallel(['lint', 'typecheck', 'test']);
console.log(`resultado: ${results.map((r) => `${r.name}=${r.code}`).join(', ')} em ${(performance.now() - t).toFixed(0)}ms (≈ a mais lenta, não a soma)`);

console.log('\n=== com uma tarefa quebrada (falha rápida) ===');
t = performance.now();
results = await runParallel(['lint', 'broken']);
for (const r of results) console.log(`  ${r.name.padEnd(7)} → ${r.code === null ? `interrompido (${r.signal})` : `código ${r.code}`}`);
