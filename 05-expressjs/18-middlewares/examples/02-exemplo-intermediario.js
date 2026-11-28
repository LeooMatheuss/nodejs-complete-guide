/**
 * Exemplo 02 (intermediário) — Autenticação, autorização, validação e erros centralizados.
 *
 * Rotas:
 *   POST   /auth/token        (didático) emite token para "ana" (user) ou "root" (admin)
 *   GET    /me                requer token
 *   POST   /orders            requer token + body válido
 *   DELETE /orders/:id        requer papel admin
 */
import express from 'express';
import { randomBytes, randomUUID } from 'node:crypto';
import { AppError, errorHandler, notFound } from './middlewares/errors.js';
import { authenticate, issueToken, requireRole } from './middlewares/auth.js';
import { validate } from './middlewares/validate.js';

// Em produção o segredo vem do ambiente (ex.: process.env.TOKEN_SECRET), nunca do código.
const SECRET = process.env.TOKEN_SECRET ?? randomBytes(32).toString('hex');
const USERS = { ana: { id: 'u1', role: 'user' }, root: { id: 'u0', role: 'admin' } };
const orders = new Map();

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  req.id = randomUUID().slice(0, 8);
  next();
});
app.use(express.json({ limit: '10kb' }));

// ATENÇÃO: rota apenas didática — um login real verifica senha com scrypt/argon2.
app.post('/auth/token', validate({ body: { username: { type: 'string', required: true, enum: Object.keys(USERS) } } }), (req, res) => {
  const user = USERS[req.body.username];
  res.json({ token: issueToken({ sub: user.id, role: user.role }, SECRET, { ttlSeconds: 300 }) });
});

const requireAuth = authenticate({ secret: SECRET });

app.get('/me', requireAuth, (req, res) => res.json(req.user));

const orderSchema = {
  body: {
    sku: { type: 'string', required: true, pattern: /^[A-Z]{2}\d{3}$/ },
    quantity: { type: 'integer', required: true, min: 1, max: 100 },
    note: { type: 'string', max: 200 },
  },
};
app.post('/orders', requireAuth, validate(orderSchema), (req, res) => {
  const order = { id: String(orders.size + 1), ...req.valid.body, ownerId: req.user.id };
  orders.set(order.id, order);
  res.status(201).json(order);
});

app.delete('/orders/:id', requireAuth, requireRole('admin'), (req, res) => {
  if (!orders.delete(req.params.id)) throw new AppError(404, 'ORDER_NOT_FOUND', `pedido ${req.params.id} não encontrado`);
  res.sendStatus(204);
});

app.get('/crash', async () => {
  throw new Error('detalhe interno que NÃO pode vazar'); // async: Express 5 encaminha
});

app.use(notFound);
app.use(errorHandler({ log: (id, err) => console.log(`   [log interno ${id}] ${err.message}`) }));

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const call = async (label, method, path, { token, body } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    });
    const text = await res.text();
    console.log(`${label.padEnd(34)} → ${res.status} ${text.replace(/"requestId":"\w+"/, '"requestId":"…"')}`);
    return text ? JSON.parse(text) : null;
  };

  const { token: userToken } = await call('token de ana (user)', 'POST', '/auth/token', { body: { username: 'ana' } });
  const { token: adminToken } = await call('token de root (admin)', 'POST', '/auth/token', { body: { username: 'root' } });
  await call('GET /me sem token', 'GET', '/me');
  await call('GET /me com token adulterado', 'GET', '/me', { token: `${userToken.slice(0, -2)}xx` });
  await call('GET /me com token', 'GET', '/me', { token: userToken });
  await call('POST /orders inválido', 'POST', '/orders', { token: userToken, body: { sku: 'abc', quantity: 0, admin: true } });
  await call('POST /orders válido', 'POST', '/orders', { token: userToken, body: { sku: 'AB123', quantity: 2 } });
  await call('POST /orders JSON malformado', 'POST', '/orders', { token: userToken, body: '{ruim' });
  await call('DELETE como user', 'DELETE', '/orders/1', { token: userToken });
  await call('DELETE como admin', 'DELETE', '/orders/1', { token: adminToken });
  await call('DELETE inexistente', 'DELETE', '/orders/1', { token: adminToken });
  await call('GET /crash', 'GET', '/crash');
  await call('GET /nada', 'GET', '/nada');
  server.close();
  server.closeAllConnections();
});
