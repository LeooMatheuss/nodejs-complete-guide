/**
 * Solução 02 — Recursos aninhados
 */
import assert from 'node:assert/strict';
import express, { Router } from 'express';

function pagination(query, { defaultLimit = 2, maxLimit = 5 } = {}) {
  const int = (v) => (/^\d+$/.test(v ?? '') && Number(v) > 0 ? Number(v) : null);
  return { page: int(query.page) ?? 1, limit: Math.min(int(query.limit) ?? defaultLimit, maxLimit) };
}

export function createBlogApp(posts) {
  const app = express();
  const comments = Router({ mergeParams: true });

  comments.get('/', (req, res) => {
    const { page, limit } = pagination(req.query);
    const all = req.post.comments;
    res.json({ data: all.slice((page - 1) * limit, page * limit), meta: { page, limit, total: all.length } });
  });

  comments.get('/:commentId', (req, res) => {
    const comment = req.post.comments.find((c) => c.id === req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'comentário não encontrado' });
    res.json(comment);
  });

  const postsRouter = Router();
  postsRouter.param('postId', (req, res, next, id) => {
    req.post = posts.find((p) => p.id === id);
    if (!req.post) return res.status(404).json({ error: `post ${id} não encontrado` });
    next();
  });
  postsRouter.use('/:postId/comments', comments);

  app.use('/posts', postsRouter);
  return app;
}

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
  console.log('✔ solução 02');
} finally {
  server.close();
  server.closeAllConnections();
}
