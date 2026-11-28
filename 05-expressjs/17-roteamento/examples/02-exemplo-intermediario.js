/**
 * Exemplo 02 (intermediário) — CRUD REST com Router, app.route e router.param.
 */
import express, { Router } from 'express';
import { randomUUID } from 'node:crypto';

// "Repositório" em memória.
const products = new Map();
const seed = { id: randomUUID(), name: 'Teclado', price: 199.9, stock: 10 };
products.set(seed.id, seed);

const router = Router();

// Executado para toda rota que tenha :id — carrega o recurso UMA vez.
router.param('id', (req, res, next, id) => {
  const product = products.get(id);
  if (!product) return res.status(404).json({ error: `produto ${id} não encontrado` });
  req.product = product;
  next();
});

/** Validação mínima (o tema é aprofundado na aula de middlewares). */
function validateProduct(body, { partial = false } = {}) {
  const errors = [];
  if (!partial || 'name' in body) {
    if (typeof body.name !== 'string' || body.name.trim().length < 2) errors.push('name: texto com 2+ caracteres');
  }
  if (!partial || 'price' in body) {
    if (typeof body.price !== 'number' || body.price < 0) errors.push('price: número ≥ 0');
  }
  if ('stock' in body && (!Number.isInteger(body.stock) || body.stock < 0)) errors.push('stock: inteiro ≥ 0');
  return errors;
}

const allowOnly = (methods) => (req, res) => res.set('allow', methods).status(405).json({ error: `use ${methods}` });

router
  .route('/')
  .get((req, res) => res.json({ data: [...products.values()], total: products.size }))
  .post((req, res) => {
    const errors = validateProduct(req.body ?? {});
    if (errors.length) return res.status(422).json({ error: 'dados inválidos', details: errors });
    const product = { id: randomUUID(), stock: 0, ...req.body };
    products.set(product.id, product);
    res.status(201).location(`${req.baseUrl}/${product.id}`).json(product);
  })
  .all(allowOnly('GET, POST'));

router
  .route('/:id')
  .get((req, res) => res.json(req.product))
  .put((req, res) => {
    const errors = validateProduct(req.body ?? {});
    if (errors.length) return res.status(422).json({ error: 'dados inválidos', details: errors });
    const replaced = { stock: 0, ...req.body, id: req.product.id }; // id da URL prevalece
    products.set(replaced.id, replaced);
    res.json(replaced);
  })
  .patch((req, res) => {
    const errors = validateProduct(req.body ?? {}, { partial: true });
    if (errors.length) return res.status(422).json({ error: 'dados inválidos', details: errors });
    const { id, ...changes } = req.body;
    Object.assign(req.product, changes);
    res.json(req.product);
  })
  .delete((req, res) => {
    products.delete(req.product.id);
    res.sendStatus(204);
  })
  .all(allowOnly('GET, PUT, PATCH, DELETE'));

const app = express();
app.use(express.json());
app.use('/api/v1/products', router);

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}/api/v1/products`;
  const call = async (method, path = '', body) => {
    const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
    const text = await res.text();
    const extra = res.headers.get('location') ? ` Location: ${res.headers.get('location').replace(/[0-9a-f-]{36}/, '<id>')}` : res.headers.get('allow') ? ` Allow: ${res.headers.get('allow')}` : '';
    console.log(`${method.padEnd(6)} ${(path || '/').replace(/[0-9a-f-]{36}/, '<id>').padEnd(10)} → ${res.status}${extra} ${text.replace(/[0-9a-f-]{36}/g, '<id>').slice(0, 110)}`);
    return text ? JSON.parse(text) : null;
  };

  await call('GET');
  const created = await call('POST', '', { name: 'Mouse', price: 89.9 });
  await call('POST', '', { name: 'X', price: -1 });
  await call('PATCH', `/${created.id}`, { stock: 5 });
  await call('PUT', `/${created.id}`, { name: 'Mouse Gamer', price: 149.9 });
  await call('DELETE', `/${created.id}`);
  await call('GET', `/${created.id}`);
  await call('POST', `/${seed.id}`);
  server.close();
  server.closeAllConnections();
});
