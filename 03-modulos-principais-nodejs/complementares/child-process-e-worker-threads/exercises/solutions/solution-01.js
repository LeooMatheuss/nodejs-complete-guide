/**
 * Solução 01 — Executor de comandos seguro
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

export function runCommand(file, args = [], { timeoutMs = 5000, input } = {}) {
  return new Promise((resolve) => {
    const started = performance.now();
    const stdout = [];
    const stderr = [];
    let timedOut = false;
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        stdout: Buffer.concat(stdout).toString('utf8'),
        stderr: Buffer.concat(stderr).toString('utf8'),
        timedOut,
        durationMs: Math.round(performance.now() - started),
        ...result,
      });
    };

    const child = spawn(file, args, { shell: false, stdio: ['pipe', 'pipe', 'pipe'] });
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGTERM');
    }, timeoutMs);

    child.stdout.on('data', (c) => stdout.push(c));
    child.stderr.on('data', (c) => stderr.push(c));
    child.on('error', (error) => {
      stderr.push(Buffer.from(`${error.code ?? ''} ${error.message}`.trim()));
      finish({ ok: false, code: null, signal: null });
    });
    child.on('close', (code, signal) => finish({ ok: code === 0 && !timedOut, code, signal }));

    child.stdin.on('error', () => {}); // processo pode fechar o stdin antes (EPIPE)
    if (input !== undefined) child.stdin.end(input);
    else child.stdin.end();
  });
}

const node = process.execPath;
const ok = await runCommand(node, ['-e', 'console.log("oi")']);
assert.equal(ok.ok, true);
assert.equal(ok.stdout.trim(), 'oi');
const fail = await runCommand(node, ['-e', 'process.stderr.write("x"); process.exit(4)']);
assert.deepEqual([fail.ok, fail.code, fail.stderr], [false, 4, 'x']);
const slow = await runCommand(node, ['-e', 'setTimeout(()=>{}, 5000)'], { timeoutMs: 100 });
assert.equal(slow.timedOut, true);
assert.equal(slow.ok, false);
const echo = await runCommand(node, ['-e', 'process.stdin.pipe(process.stdout)'], { input: 'via stdin' });
assert.equal(echo.stdout, 'via stdin');
const missing = await runCommand('programa-que-nao-existe-123');
assert.equal(missing.ok, false);
assert.equal(missing.code, null);
assert.match(missing.stderr, /ENOENT/);
const injected = await runCommand(node, ['-e', 'console.log(process.argv.length)', 'a; rm -rf /']);
assert.equal(injected.stdout.trim(), '2');
console.log('✔ solução 01');
