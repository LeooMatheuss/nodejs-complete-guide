/**
 * Exercício 02 — Prevendo a ordem de execução     Nível 3 (resolução de problemas)
 *
 * Enunciado: A função `scenario(log)` abaixo agenda callbacks em várias filas.
 *   Sem executar, preencha `expectedOrder` com a ordem exata em que `log`
 *   será chamado. Depois execute o arquivo para conferir.
 *
 * Objetivo: Consolidar o modelo mental de pilha → nextTick → microtasks →
 *   fases do event loop.
 *
 * Requisitos:
 *   - `expectedOrder` deve ser um array de strings com as 7 letras.
 *   - Escreva em comentário uma justificativa curta para cada posição.
 *
 * Dica: este arquivo é um ES Module ("type": "module" no package.json).
 *
 * Restrições:
 *   - Não altere `scenario`.
 *   - Não "descubra" a resposta executando antes de tentar.
 *
 * Resultado esperado: o teste final passa.
 *
 * Critérios de avaliação: acerto da ordem e qualidade das justificativas.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs';

export function scenario(log, done) {
  log('A');
  readFile(import.meta.filename, () => {
    setTimeout(() => { log('F'); done(); }, 0);
    setImmediate(() => log('E'));
    process.nextTick(() => log('D'));
  });
  Promise.resolve().then(() => log('C'));
  process.nextTick(() => log('B'));
  queueMicrotask(() => log('G'));
}

// TODO: substitua pelo array com a ordem correta, ex.: ['A', ...]
export const expectedOrder = [];

// ——— Teste (não altere) ———
const calls = [];
scenario((x) => calls.push(x), () => {
  assert.deepEqual(calls, expectedOrder);
  console.log('✔ exercício 02 concluído:', calls.join(' → '));
});
