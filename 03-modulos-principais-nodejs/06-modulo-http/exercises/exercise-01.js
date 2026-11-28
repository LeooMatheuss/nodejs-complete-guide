/**
 * Exercício 01 — Roteador mínimo                    Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `createRouter()` que devolve um objeto com:
 *   - add(method, pattern, handler): registra rota; pattern como "/users/:id".
 *   - match(method, pathname): devolve { handler, params } ou null; se o
 *     caminho existe para outro método, devolve { allowed: ['GET', ...] }.
 *
 * Objetivo: Entender o que um framework faz para despachar requisições.
 *
 * Requisitos:
 *   - Segmentos ":nome" capturam um segmento (sem "/") em params.
 *   - params com valores decodificados (decodeURIComponent).
 *   - Barra final opcional: "/users/" casa com "/users".
 *   - Métodos comparados em maiúsculas.
 *
 * Restrições:
 *   - Sem bibliotecas (path-to-regexp etc.).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: correção, tratamento de 405 (allowed), clareza.
 */
import assert from 'node:assert/strict';

export function createRouter() {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const router = createRouter();
const list = () => 'list';
const show = () => 'show';
const comment = () => 'comment';
router.add('GET', '/users', list);
router.add('get', '/users/:id', show);
router.add('POST', '/users/:id/comments/:commentId', comment);

assert.equal(router.match('GET', '/users').handler, list);
assert.equal(router.match('GET', '/users/').handler, list);
assert.deepEqual(router.match('GET', '/users/42').params, { id: '42' });
assert.deepEqual(router.match('GET', '/users/ana%20maria').params, { id: 'ana maria' });
assert.deepEqual(router.match('POST', '/users/7/comments/9').params, { id: '7', commentId: '9' });
assert.deepEqual(router.match('DELETE', '/users/7'), { allowed: ['GET'] });
assert.equal(router.match('GET', '/products'), null);
assert.equal(router.match('GET', '/users/1/2'), null);
console.log('✔ exercício 01 concluído');
