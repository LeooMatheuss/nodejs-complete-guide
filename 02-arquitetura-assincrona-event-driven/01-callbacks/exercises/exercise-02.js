/**
 * Exercício 02 — series e retry com callbacks   Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente duas utilidades de controle de fluxo:
 *   1. `series(tasks, done)`: executa tarefas `(cb) => {}` uma após a outra e
 *      chama done(null, resultados) com os resultados em ordem.
 *   2. `retry(times, task, done)`: executa `task(cb)`; se falhar, tenta de novo
 *      até `times` tentativas no total; done(err) com o ÚLTIMO erro se todas falharem.
 *
 * Objetivo: Entender como bibliotecas como `async` implementavam controle de
 *   fluxo antes das Promises.
 *
 * Requisitos:
 *   - series: parar na primeira falha e chamar done(err) uma única vez.
 *   - series([]) deve chamar done(null, []) de forma ASSÍNCRONA.
 *   - retry: `times` ≥ 1; devolver o resultado da primeira tentativa bem-sucedida.
 *
 * Restrições:
 *   - Sem Promises, sem async/await, sem bibliotecas.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: callback único, ausência de Zalgo, código legível.
 */
import assert from 'node:assert/strict';

export function series(tasks, done) {
  // TODO
  done(new Error('Não implementado'));
}

export function retry(times, task, done) {
  // TODO
  done(new Error('Não implementado'));
}

// ——— Testes (não altere) ———
const delayed = (value, ms, fail = false) => (cb) => setTimeout(() => (fail ? cb(new Error(value)) : cb(null, value)), ms);

let syncFlag = true;
series([], (err, res) => {
  assert.equal(syncFlag, false, 'series([]) deve ser assíncrono');
  assert.deepEqual(res, []);
});
syncFlag = false;

series([delayed('a', 30), delayed('b', 5), delayed('c', 10)], (err, res) => {
  assert.ifError(err);
  assert.deepEqual(res, ['a', 'b', 'c']);

  let doneCalls = 0;
  series([delayed('x', 5), delayed('boom', 5, true), delayed('never', 5)], (err) => {
    doneCalls++;
    assert.equal(err.message, 'boom');
    setTimeout(() => assert.equal(doneCalls, 1), 30);

    let attempts = 0;
    const flaky = (cb) => setTimeout(() => (++attempts < 3 ? cb(new Error(`falha ${attempts}`)) : cb(null, 'ok')), 5);
    retry(5, flaky, (err, value) => {
      assert.ifError(err);
      assert.equal(value, 'ok');
      assert.equal(attempts, 3);

      retry(2, delayed('sempre falha', 1, true), (err) => {
        assert.equal(err.message, 'sempre falha');
        console.log('✔ exercício 02 concluído');
      });
    });
  });
});
