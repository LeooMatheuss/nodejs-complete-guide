/**
 * Exercício 02 — Recursos aninhados                 Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `createBlogApp(posts)` onde `posts` é um array
 *   [{ id, title, comments: [{ id, author, text }] }], com:
 *   - GET /posts/:postId/comments?page=&limit=  → 200 { data, meta: { page, limit, total } }
 *   - GET /posts/:postId/comments/:commentId    → 200 comentário | 404
 *   - post inexistente → 404 { error } em qualquer rota aninhada.
 *
 * Objetivo: Rotas aninhadas com mergeParams, router.param e paginação.
 *
 * Requisitos:
 *   - Use um Router de comentários com { mergeParams: true } montado em
 *     /posts/:postId/comments.
 *   - limit padrão 2, máximo 5; page padrão 1; valores inválidos → padrão.
 *
 * Restrições:
 *   - Não altere o array recebido.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: params mesclados, paginação robusta.
 */
import assert from 'node:assert/strict';
import express, { Router } from 'express';

export function createBlogApp(posts) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const posts = [
  { id: '10', title: 'Streams', comments: Array.from({ length: 7 }, (_, i) => ({ id: String(i + 1), author: `u${i}`, text: `c${i}` })) },
  { id: '20', title: 'Vazio', comments: [] },
];
const server = createBlogApp(posts).listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}`;
const get = async (p) => {
  const res = await fetch(base + p);
  return { status: res.status, body: await res.json() };
};
try {
  let r = await get('/posts/10/comments');
  assert.deepEqual(r.body.meta, { page: 1, limit: 2, total: 7 });
  assert.deepEqual(r.body.data.map((c) => c.id), ['1', '2']);
  r = await get('/posts/10/comments?page=4&limit=2');
  assert.deepEqual(r.body.data.map((c) => c.id), ['7']);
  r = await get('/posts/10/comments?limit=100&page=-3');
  assert.deepEqual(r.body.meta, { page: 1, limit: 5, total: 7 });
  assert.equal((await get('/posts/10/comments/3')).body.author, 'u2');
  assert.equal((await get('/posts/10/comments/99')).status, 404);
  assert.equal((await get('/posts/99/comments')).status, 404);
  assert.deepEqual((await get('/posts/20/comments')).body, { data: [], meta: { page: 1, limit: 2, total: 0 } });
  console.log('✔ exercício 02 concluído');
} finally {
  server.close();
  server.closeAllConnections();
}
