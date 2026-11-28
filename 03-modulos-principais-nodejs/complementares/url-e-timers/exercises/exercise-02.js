/**
 * Exercício 02 — Cache com TTL                      Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente a classe `TtlCache` com:
 *   - constructor({ defaultTtlMs = 1000, sweepIntervalMs = 0 })
 *   - set(key, value, ttlMs = defaultTtlMs)
 *   - get(key): valor ou undefined se ausente/expirado (expirados são removidos)
 *   - has(key), delete(key), get size (apenas não expirados)
 *   - close(): para a varredura periódica
 *
 * Objetivo: Combinar timers, unref e medição de tempo monotônica.
 *
 * Requisitos:
 *   - Expiração verificada na leitura (lazy) usando performance.now().
 *   - Se sweepIntervalMs > 0, um setInterval remove expirados periodicamente;
 *     esse timer deve usar unref() para não prender o processo.
 *   - NÃO criar um timer por chave (não escala para milhões de chaves).
 *
 * Restrições:
 *   - Sem bibliotecas.
 *
 * Resultado esperado: os testes passam e o processo termina sozinho.
 *
 * Critérios de avaliação: correção, ausência de timers por chave, unref.
 */
import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';

export class TtlCache {
  // TODO
}

// ——— Testes (não altere) ———
const cache = new TtlCache({ defaultTtlMs: 40, sweepIntervalMs: 10 });
cache.set('a', 1);
cache.set('b', 2, 200);
assert.equal(cache.get('a'), 1);
assert.equal(cache.size, 2);
await sleep(60);
assert.equal(cache.get('a'), undefined);
assert.equal(cache.has('a'), false);
assert.equal(cache.get('b'), 2);
assert.equal(cache.size, 1);
cache.delete('b');
assert.equal(cache.size, 0);
// Sem close(): o processo deve terminar mesmo assim (timer com unref).
console.log('✔ exercício 02 concluído');
