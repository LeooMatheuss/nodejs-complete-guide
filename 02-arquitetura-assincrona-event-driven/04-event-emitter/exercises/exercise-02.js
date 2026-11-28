/**
 * Exercício 02 — Barramento com curingas e histórico   Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `EventBus` (pode herdar de EventEmitter) com:
 *   - publish(topic, payload): emite o tópico exato e também notifica quem
 *     assinou o curinga do namespace ("order:*" recebe "order:placed").
 *     Listeners de curinga recebem (payload, topic).
 *   - subscribe(pattern, fn): retorna uma função `unsubscribe()`.
 *   - history(limit = 10): últimos eventos publicados [{ topic, payload }],
 *     do mais antigo para o mais novo, no máximo 100 armazenados.
 *
 * Objetivo: Aplicar EventEmitter para construir uma abstração reutilizável.
 *
 * Requisitos:
 *   - Assinante exato recebe (payload).
 *   - unsubscribe remove apenas aquele assinante.
 *   - Histórico limitado (sem vazamento de memória).
 *
 * Restrições:
 *   - Sem bibliotecas.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: API simples, ausência de vazamentos, ordem correta.
 */
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';

export class EventBus extends EventEmitter {
  // TODO
}

// ——— Testes (não altere) ———
const bus = new EventBus();
const exact = [];
const wildcard = [];
const unsubExact = bus.subscribe('order:placed', (p) => exact.push(p.id));
bus.subscribe('order:*', (p, topic) => wildcard.push(`${topic}#${p.id}`));

bus.publish('order:placed', { id: 1 });
bus.publish('order:cancelled', { id: 1 });
bus.publish('user:created', { id: 9 });
unsubExact();
bus.publish('order:placed', { id: 2 });

assert.deepEqual(exact, [1]);
assert.deepEqual(wildcard, ['order:placed#1', 'order:cancelled#1', 'order:placed#2']);
assert.deepEqual(bus.history(2).map((h) => h.topic), ['user:created', 'order:placed']);
for (let i = 0; i < 150; i++) bus.publish('tick', { i });
assert.equal(bus.history(1000).length, 100);
console.log('✔ exercício 02 concluído');
