/**
 * Exemplo 03 (avançado) — Recursos do Express 5 e desligamento gracioso.
 *
 * 1. Handler async que rejeita → tratador de erros (sem try/catch).
 * 2. Curinga nomeado '/*splat' e parâmetro opcional '{.:format}'.
 * 3. O mesmo endpoint com node:http puro, para comparar.
 * 4. Desligamento gracioso com server.close().
 */
import express from 'express';
import http from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';

const users = new Map([['1', { id: '1', name: 'Ana' }]]);
async function findUser(id) {
  await delay(5); // simula banco
  if (id === 'db-down') throw Object.assign(new Error('conexão com o banco recusada'), { status: 503, expose: false });
  return users.get(id) ?? null;
}

const app = express();
app.disable('x-powered-by');

app.get('/users/:id', async (req, res) => {
  const user = await findUser(req.params.id); // rejeição → next(err) automático
  if (!user) return res.status(404).json({ error: 'usuário não encontrado' });
  res.json(user);
});

// '{.:format}' = sufixo opcional: /report e /report.csv
app.get('/report{.:format}', (req, res) => {
  const format = req.params.format ?? 'json';
  if (format === 'csv') return res.type('text/csv').send('id,name\n1,Ana\n');
  res.json({ format, rows: [...users.values()] });
});

// '/*splat' captura o resto do caminho como array de segmentos.
app.get('/files/*splat', (req, res) => {
  res.json({ segments: req.params.splat, joined: req.params.splat.join('/') });
});

app.use((err, req, res, next) => {
  console.log(`   [erro tratado] ${err.message}`);
  res.status(err.status ?? 500).json({ error: err.expose ? err.message : 'serviço temporariamente indisponível' });
});

// Mesmo endpoint de usuários com node:http puro: roteamento, parse e erros manuais.
const raw = http.createServer(async (req, res) => {
  const match = /^\/users\/([^/]+)$/.exec(new URL(req.url, 'http://x').pathname);
  try {
    if (req.method !== 'GET' || !match) return res.writeHead(404, { 'content-type': 'application/json' }).end('{"error":"rota não encontrada"}');
    const user = await findUser(decodeURIComponent(match[1]));
    res.writeHead(user ? 200 : 404, { 'content-type': 'application/json' }).end(JSON.stringify(user ?? { error: 'usuário não encontrado' }));
  } catch {
    res.writeHead(503, { 'content-type': 'application/json' }).end('{"error":"serviço temporariamente indisponível"}');
  }
});

const server = app.listen(0);
await new Promise((r) => server.once('listening', r));
await new Promise((r) => raw.listen(0, r));
const base = `http://localhost:${server.address().port}`;
const rawBase = `http://localhost:${raw.address().port}`;

for (const path of ['/users/1', '/users/99', '/users/db-down', '/report', '/report.csv', '/files/docs/2026/plano.pdf']) {
  const res = await fetch(base + path);
  console.log(`express  GET ${path.padEnd(28)} → ${res.status} ${(await res.text()).trim().replace(/\n/g, '\\n')}`);
}
for (const path of ['/users/1', '/users/db-down']) {
  const res = await fetch(rawBase + path);
  console.log(`node:http GET ${path.padEnd(27)} → ${res.status} ${await res.text()}`);
}

// Desligamento gracioso: para de aceitar conexões e espera as atuais.
for (const s of [server, raw]) {
  await new Promise((resolve) => {
    s.close(resolve);
    s.closeIdleConnections();
  });
}
console.log('servidores encerrados graciosamente');
