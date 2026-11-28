/**
 * Exercício 01 — Executor de comandos seguro         Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `runCommand(file, args = [], { timeoutMs = 5000, input } = {})`
 *   que executa um programa e SEMPRE resolve (nunca rejeita) com:
 *   { ok, code, signal, stdout, stderr, timedOut, durationMs }
 *
 * Objetivo: Encapsular child_process com segurança e informação útil.
 *
 * Requisitos:
 *   - Sem shell (args em array).
 *   - ok = true somente se code === 0 e não houve timeout.
 *   - timedOut = true se o processo foi morto pelo prazo.
 *   - Se `input` for informado, escrevê-lo no stdin do processo.
 *   - Programa inexistente: ok=false, code=null e stderr com a mensagem do erro.
 *
 * Restrições:
 *   - Use spawn (não exec).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: segurança (sem shell), tratamento de todos os desfechos.
 */
import assert from 'node:assert/strict';

export function runCommand(file, args = [], { timeoutMs = 5000, input } = {}) {
  // TODO
  return Promise.reject(new Error('Não implementado'));
}

// ——— Testes (não altere) ———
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
assert.equal(injected.stdout.trim(), '2'); // argv[0]=node, argv[1]="a; rm -rf /" literal
console.log('✔ exercício 01 concluído');
