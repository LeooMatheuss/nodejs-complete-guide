/**
 * Exemplo 01 (básico) — O que seria publicado? (npm pack --dry-run)
 *
 * Executa `npm pack --dry-run --json` na biblioteca my-lib. É uma operação
 * LOCAL: não acessa o registro e não publica nada.
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readdir } from 'node:fs/promises';
import path from 'node:path';

const run = promisify(execFile);
const libDir = path.join(import.meta.dirname, 'my-lib');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

let report;
try {
  const { stdout } = await run(npm, ['pack', '--dry-run', '--json', '--ignore-scripts'], {
    cwd: libDir,
    shell: process.platform === 'win32', // npm.cmd exige shell no Windows
  });
  [report] = JSON.parse(stdout);
} catch (error) {
  console.log('não foi possível executar o npm:', error.code ?? error.message);
  process.exit(0);
}

const all = await readdir(libDir, { recursive: true });
const included = new Set(report.files.map((f) => f.path));
console.log(`pacote : ${report.name}@${report.version}`);
console.log(`arquivo: ${report.filename} | compactado ${report.size} B | descompactado ${report.unpackedSize} B`);
console.log('\nconteúdo do diretório × incluído no pacote:');
for (const entry of all.sort()) {
  if (entry === 'src' || entry === 'test') continue; // diretórios
  console.log(`  ${included.has(entry.split(path.sep).join('/')) ? '✔ publicado ' : '✖ fora      '} ${entry}`);
}
console.log('\nObserve: package.json e README entram sempre; test/ e .env.example ficam de fora por causa de "files".');
