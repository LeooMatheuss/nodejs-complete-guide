/**
 * Exemplo 03 (avançado) — Rotas aninhadas, paginação, filtros e versionamento.
 *
 *   GET /api/v1/users/:userId/orders?status=paid&sort=-total&page=2&limit=3
 */
import express, { Router } from 'express';

// Dados de exemplo.
const users = new Map([['1', { id: '1', name: 'Ana' }], ['2', { id: '2', name: 'Bruno' }]]);
const orders = Array.from({ length: 11 }, (_, i) => ({
  id: String(i + 1),
  userId: i % 4 === 0 ? '2' : '1',
  status: ['paid', 'pending', 'cancelled'][i % 3],
  total: ((i * 37) % 200) + 10,
  createdAt: new Date(Date.UTC(2026, 0, 1 + i)).toISOString(),
}));

const SORTABLE = new Set(['createdAt', 'total']);
const STATUSES = new Set(['paid', 'pending', 'cancelled']);

function parsePagination(query, { defaultLimit = 10, maxLimit = 50 } = {}) {
  const toInt = (v) => (/^\d+$/.test(v ?? '') ? Number(v) : null);
  const page = Math.max(toInt(query.page) ?? 1, 1);
  const limit = Math.min(Math.max(toInt(query.limit) ?? defaultLimit, 1), maxLimit);
  return { page, limit, offset: (page - 1) * limit };
}

/** Monta links de navegação preservando os outros parâmetros da query. */
function pageLinks(req, page, totalPages) {
  const make = (p) => {
    const url = new URL(req.originalUrl, 'http://placeholder');
    url.searchParams.set('page', String(p));
    return `${url.pathname}${url.search}`;
  };
  return {
    self: make(page),
    first: make(1),
    last: make(Math.max(totalPages, 1)),
    prev: page > 1 ? make(page - 1) : null,
    next: page < totalPages ? make(page + 1) : null,
  };
}

// Router filho: precisa de mergeParams para ler :userId do pai.
const userOrders = Router({ mergeParams: true });
userOrders.get('/', (req, res) => {
  const { page, limit, offset } = parsePagination(req.query);
  const { status } = req.query;
  if (status !== undefined && !STATUSES.has(status)) {
    return res.status(400).json({ error: `status deve ser um de: ${[...STATUSES].join(', ')}` });
  }
  // sort=total (asc) ou sort=-total (desc); apenas campos permitidos.
  const rawSort = String(req.query.sort ?? '-createdAt');
  const field = rawSort.replace(/^-/, '');
  if (!SORTABLE.has(field)) return res.status(400).json({ error: `sort permitido: ${[...SORTABLE].join(', ')}` });
  const direction = rawSort.startsWith('-') ? -1 : 1;

  const filtered = orders
    .filter((o) => o.userId === req.params.userId && (!status || o.status === status))
    .sort((a, b) => (a[field] > b[field] ? 1 : a[field] < b[field] ? -1 : 0) * direction);
  const totalPages = Math.ceil(filtered.length / limit);
  res.json({
    data: filtered.slice(offset, offset + limit),
    meta: { page, limit, total: filtered.length, totalPages, sort: rawSort },
    links: pageLinks(req, page, totalPages),
  });
});

const usersRouter = Router();
usersRouter.param('userId', (req, res, next, id) => {
  if (!users.has(id)) return res.status(404).json({ error: `usuário ${id} não encontrado` });
  next();
});
usersRouter.get('/:userId', (req, res) => res.json(users.get(req.params.userId)));
usersRouter.use('/:userId/orders', userOrders);

// Versionamento: v2 poderia mudar o formato sem quebrar clientes da v1.
const v1 = Router();
v1.use('/users', usersRouter);
const app = express();
app.use('/api/v1', v1);
app.use((req, res) => res.status(404).json({ error: 'rota não encontrada' }));

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  for (const path of [
    '/api/v1/users/1/orders?limit=3',
    '/api/v1/users/1/orders?status=paid&sort=-total&limit=2&page=1',
    '/api/v1/users/1/orders?sort=password',
    '/api/v1/users/9/orders',
    '/api/v2/users/1',
  ]) {
    const res = await fetch(base + path);
    const body = await res.json();
    console.log(`\nGET ${path} → ${res.status}`);
    if (body.data) {
      console.log('   ids :', body.data.map((o) => `${o.id}(${o.status},${o.total})`).join(' '));
      console.log('   meta:', body.meta);
      console.log('   next:', body.links.next);
    } else console.log('  ', body);
  }
  server.close();
  server.closeAllConnections();
});
