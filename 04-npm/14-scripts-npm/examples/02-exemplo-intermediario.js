/**
 * Exemplo 02 (intermediário) — Mini executor de scripts com pre/post.
 *
 * Reproduz, de forma simplificada, o que `npm run <script>` faz:
 *   pre<script> → <script> (+ argumentos) → post<script>
 * com node_modules/.bin no PATH e npm_lifecycle_event em cada etapa.
 */
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import path from 'node:path';

const projectDir = path.join(import.meta.dirname, 'demo-project');
const pkg = JSON.parse(await readFile(path.join(projectDir, 'package.json'), 'utf8'));

async function exec(command, extraEnv) {
  const env = {
    ...process.env,
    PATH: [path.join(projectDir, 'node_modules', '.bin'), process.env.PATH].join(path.delimiter),
    npm_package_name: pkg.name,
    npm_package_version: pkg.version,
    ...extraEnv,
  };
  // shell: true aqui é aceitável porque os comandos vêm do NOSSO package.json,
  // não de entrada de usuários — é exatamente o que o npm faz.
  const child = spawn(command, { cwd: projectDir, env, shell: true, stdio: 'inherit' });
  const [code] = await once(child, 'exit');
  return code;
}

async function runScript(name, args = []) {
  if (!pkg.scripts[name]) {
    console.error(`script "${name}" não existe. Disponíveis: ${Object.keys(pkg.scripts).join(', ')}`);
    return 1;
  }
  for (const step of [`pre${name}`, name, `post${name}`]) {
    if (!pkg.scripts[step]) continue;
    const command = step === name ? [pkg.scripts[step], ...args].join(' ') : pkg.scripts[step];
    console.log(`\n> ${pkg.name}@${pkg.version} ${step}\n> ${command}`);
    const code = await exec(command, { npm_lifecycle_event: step });
    if (code !== 0) {
      console.error(`\n"${step}" terminou com código ${code}; etapas seguintes canceladas.`);
      return code;
    }
  }
  return 0;
}

console.log('=== run build ===');
await runScript('build');
console.log('\n=== run broken (deve falhar) ===');
const code = await runScript('broken');
console.log(`\ncódigo propagado: ${code}`);
