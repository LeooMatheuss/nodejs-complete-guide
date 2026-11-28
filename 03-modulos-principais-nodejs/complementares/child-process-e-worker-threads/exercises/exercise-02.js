/**
 * Exercício 02 — Função em uma Worker Thread         Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `runInWorker(fn, data, { timeoutMs = 2000 })` que
 *   executa a função PURA `fn(data)` em uma Worker Thread e resolve com o
 *   resultado.
 *
 * Objetivo: Entender o isolamento entre threads (sem closures compartilhadas)
 *   e o ciclo de vida de um Worker.
 *
 * Requisitos:
 *   - Use `new Worker(código, { eval: true, workerData })`, enviando o
 *     código-fonte da função (fn.toString()).
 *   - Erros lançados por fn → rejeição com a mensagem original.
 *   - Timeout → worker.terminate() e rejeição com code 'ETIMEDOUT'.
 *   - O worker deve sempre ser encerrado ao final.
 *
 * Restrições:
 *   - `fn` não pode usar variáveis externas (não existem dentro do worker).
 *     Explique em comentário por quê.
 *   - Atenção: avaliar código recebido de usuários é perigoso; aqui o código
 *     é do próprio programa.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: limpeza do worker, propagação de erros, timeout.
 */
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';

export function runInWorker(fn, data, { timeoutMs = 2000 } = {}) {
  // TODO
  return Promise.reject(new Error('Não implementado'));
}

// ——— Testes (não altere) ———
const sumSquares = (n) => {
  let s = 0;
  for (let i = 1; i <= n; i++) s += i * i;
  return s;
};
assert.equal(await runInWorker(sumSquares, 1000), sumSquares(1000));
assert.deepEqual(await runInWorker((o) => ({ ...o, doubled: o.x * 2 }), { x: 21 }), { x: 21, doubled: 42 });
await assert.rejects(runInWorker(() => { throw new Error('falha no worker'); }, null), { message: 'falha no worker' });
await assert.rejects(runInWorker(() => { for (;;); }, null, { timeoutMs: 100 }), { code: 'ETIMEDOUT' });
console.log('✔ exercício 02 concluído');
