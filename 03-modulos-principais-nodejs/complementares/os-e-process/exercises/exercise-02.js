/**
 * Exercício 02 — Gerenciador de desligamento        Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `createShutdownManager({ timeoutMs = 5000 })` que
 *   devolve { register(name, hook), shutdown(reason) }:
 *   - register: adiciona um hook async; hooks rodam na ORDEM INVERSA do
 *     registro (o último recurso aberto é o primeiro a fechar, como uma pilha).
 *   - shutdown: executa os hooks em sequência e resolve com um relatório
 *     [{ name, ok, error? }]. Falha em um hook não impede os seguintes.
 *     Chamadas repetidas devolvem a MESMA Promise (idempotente).
 *   - Se o total passar de timeoutMs, resolve com os hooks restantes
 *     marcados { ok: false, error: 'timeout' }.
 *
 * Objetivo: Projetar o encerramento ordenado de recursos (HTTP, banco, filas).
 *
 * Requisitos: conforme acima. (A integração com process.on('SIGTERM') fica
 *   para o seu código; os testes chamam shutdown diretamente.)
 *
 * Restrições:
 *   - Não chame process.exit dentro do gerenciador.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: ordem, isolamento de falhas, idempotência e prazo.
 */
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

export function createShutdownManager({ timeoutMs = 5000 } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const order = [];
const m = createShutdownManager({ timeoutMs: 200 });
m.register('db', async () => { await delay(10); order.push('db'); });
m.register('queue', async () => { throw new Error('fila já estava fechada'); });
m.register('http', async () => { await delay(10); order.push('http'); });
const p1 = m.shutdown('SIGTERM');
const p2 = m.shutdown('SIGINT');
assert.equal(p1, p2, 'shutdown deve ser idempotente');
const report = await p1;
assert.deepEqual(order, ['http', 'db']);
assert.deepEqual(report.map((r) => [r.name, r.ok]), [['http', true], ['queue', false], ['db', true]]);
assert.match(report[1].error, /fila/);

const slow = createShutdownManager({ timeoutMs: 50 });
slow.register('fast', async () => {});
slow.register('stuck', () => new Promise(() => {})); // nunca termina
const r2 = await slow.shutdown('SIGTERM');
assert.deepEqual(r2, [{ name: 'stuck', ok: false, error: 'timeout' }, { name: 'fast', ok: false, error: 'timeout' }]);
console.log('✔ exercício 02 concluído');
