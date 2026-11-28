/**
 * Exercício 01 — URLs de API e paginação            Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente:
 *   - buildApiUrl(base, path, query = {}): devolve a URL (string) juntando
 *     base + path e adicionando a query. Valores array viram parâmetros
 *     repetidos; null/undefined são omitidos.
 *   - parsePagination(urlString, { maxLimit = 100 }): lê page e limit da
 *     query e devolve { page, limit, offset } com padrões page=1, limit=20.
 *
 * Objetivo: Usar URL/URLSearchParams e validar entrada numérica.
 *
 * Requisitos:
 *   - base pode ou não terminar com "/"; path pode ou não começar com "/".
 *     O path da base deve ser preservado ("https://x.com/api" + "users" → /api/users).
 *   - page < 1 ou inválido → 1; limit inválido → 20; limit > maxLimit → maxLimit.
 *   - offset = (page - 1) * limit.
 *
 * Restrições:
 *   - Não concatene query strings manualmente.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: codificação correta, saneamento dos números.
 */
import assert from 'node:assert/strict';

export function buildApiUrl(base, path, query = {}) {
  // TODO
  throw new Error('Não implementado');
}

export function parsePagination(urlString, { maxLimit = 100 } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
assert.equal(buildApiUrl('https://x.com/api', 'users', { q: 'joão silva', role: ['admin', 'dev'], empty: null }),
  'https://x.com/api/users?q=jo%C3%A3o+silva&role=admin&role=dev');
assert.equal(buildApiUrl('https://x.com/api/', '/users/7'), 'https://x.com/api/users/7');
assert.deepEqual(parsePagination('http://h/items?page=3&limit=10'), { page: 3, limit: 10, offset: 20 });
assert.deepEqual(parsePagination('http://h/items'), { page: 1, limit: 20, offset: 0 });
assert.deepEqual(parsePagination('http://h/items?page=-5&limit=abc'), { page: 1, limit: 20, offset: 0 });
assert.deepEqual(parsePagination('http://h/items?page=2&limit=5000'), { page: 2, limit: 100, offset: 100 });
assert.deepEqual(parsePagination('http://h/items?page=2.7&limit=10'), { page: 1, limit: 10, offset: 0 });
console.log('✔ exercício 01 concluído');
