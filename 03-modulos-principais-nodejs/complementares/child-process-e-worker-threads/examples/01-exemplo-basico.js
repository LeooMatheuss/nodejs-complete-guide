/**
 * Exemplo 01 (básico) — execFile e spawn.
 *
 * Para ser portável (Linux/macOS/Windows), executamos o próprio binário do
 * Node (process.execPath) em vez de comandos do sistema como `ls`.
 */
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { once } from 'node:events';

const execFileAsync = promisify(execFile);

// 1) execFile: roda um programa, sem shell, e devolve a saída bufferizada.
const { stdout } = await execFileAsync(process.execPath, ['-p', 'process.versions.v8']);
console.log('1) execFile → V8 do processo filho:', stdout.trim());

// 2) Código de saída ≠ 0 vira rejeição com code e stderr.
try {
  await execFileAsync(process.execPath, ['-e', 'console.error("falhei"); process.exit(3)']);
} catch (error) {
  console.log('2) falha → code', error.code, '| stderr:', error.stderr.trim());
}

// 3) Timeout: o filho é morto com SIGTERM se passar do prazo.
try {
  await execFileAsync(process.execPath, ['-e', 'setTimeout(() => {}, 10_000)'], { timeout: 200 });
} catch (error) {
  console.log('3) timeout → killed:', error.killed, '| signal:', error.signal);
}

// 4) spawn: saída como stream (ideal para processos longos ou saídas grandes).
const child = spawn(process.execPath, ['-e', 'for (let i = 1; i <= 3; i++) setTimeout(() => console.log(`linha ${i}`), i * 30)'], {
  env: { PATH: process.env.PATH }, // ambiente mínimo: não vaze segredos do pai
});
child.stdout.setEncoding('utf8');
child.stdout.on('data', (chunk) => process.stdout.write(`4) spawn stdout: ${chunk}`));
const [code] = await once(child, 'exit');
console.log('   spawn terminou com código', code);

// 5) Injeção de comandos: argumentos em array NÃO passam por um shell.
const malicious = 'arquivo.txt; echo HACKEADO';
const { stdout: echoed } = await execFileAsync(process.execPath, ['-e', 'console.log(JSON.stringify(process.argv[1]))', malicious]);
console.log('5) argumento malicioso chegou como UM argumento literal:', echoed.trim());
