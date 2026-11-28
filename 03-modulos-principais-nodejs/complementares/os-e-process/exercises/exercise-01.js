/**
 * Exercício 01 — Endpoint de saúde                  Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `getHealth({ maxHeapMb = 512 } = {})` que devolve:
 *   { status, uptimeSeconds, memory: { rssMb, heapUsedMb }, load, cpus }
 *
 * Objetivo: Usar os e process para diagnóstico de um serviço.
 *
 * Requisitos:
 *   - status: 'ok' se heapUsedMb < maxHeapMb, senão 'degraded'.
 *   - Valores em MB com no máximo 1 casa decimal (number, não string).
 *   - uptimeSeconds inteiro.
 *   - load: número (carga média de 1 minuto, 2 casas decimais).
 *   - cpus: os.availableParallelism().
 *   - NÃO incluir dados sensíveis (hostname, usuário, env, caminhos).
 *
 * Restrições:
 *   - Somente módulos nativos.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: tipos corretos e ausência de dados sensíveis.
 */
import assert from 'node:assert/strict';
import os from 'node:os';

export function getHealth({ maxHeapMb = 512 } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const h = getHealth();
assert.equal(h.status, 'ok');
assert.equal(Number.isInteger(h.uptimeSeconds), true);
assert.equal(typeof h.memory.rssMb, 'number');
assert.equal(Math.round(h.memory.heapUsedMb * 10), h.memory.heapUsedMb * 10);
assert.equal(typeof h.load, 'number');
assert.equal(h.cpus, os.availableParallelism());
assert.equal(getHealth({ maxHeapMb: 0.001 }).status, 'degraded');
const serialized = JSON.stringify(h);
assert.ok(!serialized.includes(os.hostname()) && !serialized.includes(os.homedir()));
console.log('✔ exercício 01 concluído', h);
