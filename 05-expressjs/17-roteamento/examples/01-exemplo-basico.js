/**
 * Exemplo 01 (básico) — Métodos, parâmetros e query strings.
 */
import express from 'express';

const app = express();
app.use(express.json());

// Mesmo caminho, métodos diferentes.
app.get('/articles', (req, res) => res.json({ action: 'listar' }));
app.post('/articles', (req, res) => res.status(201).json({ action: 'criar', body: req.body }));

// Rota específica ANTES da genérica: senão "latest" seria lido como :slug.
app.get('/articles/latest', (req, res) => res.json({ action: 'mais recente' }));
app.get('/articles/:slug', (req, res) => res.json({ action: 'detalhar', slug: req.params.slug }));

// Vários parâmetros.
app.get('/users/:userId/articles/:articleId', (req, res) => res.json(req.params));

// Parâmetro opcional (sintaxe do Express 5).
app.get('/archive{/:year}', (req, res) => res.json({ year: req.params.year ?? 'todos' }));

// Curinga nomeado.
app.get('/docs/*path', (req, res) => res.json({ path: req.params.path }));

// Query string: sempre strings (ou arrays) → converter e validar.
app.get('/search', (req, res) => {
  const term = String(req.query.q ?? '').trim();
  const page = Number.parseInt(req.query.page ?? '1', 10);
  const tags = [req.query.tag ?? []].flat(); // aceita ?tag=a e ?tag=a&tag=b
  res.json({ term, page: Number.isInteger(page) && page > 0 ? page : 1, tags, raw: req.query });
});

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const calls = [
    ['GET', '/articles'],
    ['POST', '/articles'],
    ['GET', '/articles/latest'],
    ['GET', '/articles/node-streams'],
    ['GET', '/users/7/articles/42'],
    ['GET', '/archive'],
    ['GET', '/archive/2026'],
    ['GET', '/docs/guia/express/rotas.md'],
    ['GET', '/search?q=node&page=2&tag=api&tag=rest'],
    ['GET', '/search?page=abc'],
  ];
  for (const [method, path] of calls) {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json' },
      body: method === 'POST' ? JSON.stringify({ title: 'Olá' }) : undefined,
    });
    console.log(`${method.padEnd(4)} ${path.padEnd(42)} → ${res.status} ${await res.text()}`);
  }
  server.close();
  server.closeAllConnections();
});
