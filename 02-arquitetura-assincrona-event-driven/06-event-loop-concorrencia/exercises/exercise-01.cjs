/**
 * Exercício 01 — Ordem de execução em CommonJS    Nível 3 (resolução de problemas)
 *
 * Enunciado: Sem executar, preencha `expectedOrder` com a ordem dos logs do
 *   cenário abaixo. O cenário começa dentro de um callback de I/O (fs.stat),
 *   o que torna a ordem determinística.
 *
 * Objetivo: Dominar a ordem entre nextTick, microtasks e fases do loop,
 *   inclusive agendamentos aninhados.
 *
 * Requisitos:
 *   - `expectedOrder` com as 8 letras na ordem real.
 *   - Comentário justificando cada posição.
 *
 * Restrições:
 *   - Não altere `scenario`.
 *
 * Resultado esperado: o teste passa.
 *
 * Critérios de avaliação: acerto e justificativa (Nível 1 se feito com ajuda
 *   do diagrama do README; Nível 3 se feito de memória).
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');

function scenario(log, done) {
  fs.stat(__filename, () => {
    setTimeout(() => {
      log('F');
      Promise.resolve().then(() => log('G'));
      setImmediate(() => { log('H'); done(); });
    }, 0);
    setImmediate(() => log('E'));
    Promise.resolve().then(() => {
      log('C');
      process.nextTick(() => log('D'));
    });
    process.nextTick(() => log('B'));
    log('A');
  });
}

// TODO: preencha
const expectedOrder = [];

// ——— Teste (não altere) ———
const calls = [];
scenario((x) => calls.push(x), () => {
  assert.deepEqual(calls, expectedOrder);
  console.log('✔ exercício 01 concluído:', calls.join(' → '));
});

module.exports = { scenario, expectedOrder };
