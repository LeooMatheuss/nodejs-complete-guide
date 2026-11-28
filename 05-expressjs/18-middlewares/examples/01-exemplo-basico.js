/**
 * Exemplo 01 (básico) — Pipeline, ordem de execução e next().
 */
import express from 'express';
import { randomUUID } from 'node:crypto';

const app = express();
const trace = [];

// 1) Request id: correlaciona logs de uma mesma requisição.
app.use((req, res, next) => {
  req.id = req.get('x-request-id') ?? randomUUID().slice(0, 8);
  res.set('x-request-id', req.id);
  trace.push('requestId');
  next();
});

// 2) Logger: registra ao FINAL (res 'finish'), quando status e duração são conhecidos.
app.use((req, res, next) => {
  const start = performance.now();
  trace.push('logger:início');
  res.on('finish', () => {
    trace.push('logger:fim');
    console.log(`[${req.id}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${(performance.now() - start).toFixed(1)}ms)`);
  });
  next();
});

// 3) Middleware só para um prefixo.
app.use('/admin', (req, res, next) => {
  trace.push('admin-guard');
  if (req.get('x-admin') !== 'sim') return res.status(403).json({ error: 'apenas administradores' }); // encerra
  next();
});

// 4) Middlewares por rota (encadeados) e next('route').
const loadUser = (req, res, next) => {
  trace.push('loadUser');
  req.user = { id: req.params.id, name: `user-${req.params.id}` };
  if (req.params.id === 'me') return next('route'); // pula para a PRÓXIMA rota com o mesmo caminho
  next();
};
app.get('/users/:id', loadUser, (req, res) => {
  trace.push('handler:users');
  res.json(req.user);
});
app.get('/users/:id', (req, res) => {
  trace.push('handler:me');
  res.json({ id: 'me', note: 'rota alternativa alcançada via next("route")' });
});

app.get('/admin/stats', (req, res) => {
  trace.push('handler:stats');
  res.json({ users: 42 });
});

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  for (const [path, headers] of [['/users/7', {}], ['/users/me', {}], ['/admin/stats', {}], ['/admin/stats', { 'x-admin': 'sim' }]]) {
    trace.length = 0;
    const res = await fetch(base + path, { headers });
    const body = await res.text();
    await new Promise((r) => setImmediate(r)); // deixa o 'finish' registrar
    console.log(`   corpo: ${body}`);
    console.log(`   ordem: ${trace.join(' → ')}\n`);
  }
  server.close();
  server.closeAllConnections();
});
