/**
 * Exemplo 03 (avançado) — CORS, rate limiting e cabeçalhos de segurança.
 */
import express from 'express';
import { errorHandler, notFound } from './middlewares/errors.js';
import { cors, rateLimit, securityHeaders } from './middlewares/security.js';

const app = express();
app.set('trust proxy', false); // sem proxy na frente: req.ip é o IP real da conexão
app.use(securityHeaders());
app.use(cors({ origins: ['https://app.exemplo.com'], credentials: true }));
app.use('/auth/login', rateLimit({ windowMs: 60_000, limit: 3 })); // mais rígido no login
app.use(rateLimit({ windowMs: 60_000, limit: 100 }));
app.use(express.json());

app.get('/api/profile', (req, res) => res.json({ name: 'Ana' }));
app.put('/api/profile', (req, res) => res.json({ updated: true }));
app.post('/auth/login', (req, res) => res.status(401).json({ error: 'credenciais inválidas' }));
app.use(notFound);
app.use(errorHandler());

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const pick = (res, names) => Object.fromEntries(names.map((n) => [n, res.headers.get(n)]).filter(([, v]) => v !== null));

  console.log('— Cabeçalhos de segurança —');
  const r1 = await fetch(`${base}/api/profile`);
  console.log(pick(r1, ['content-security-policy', 'x-content-type-options', 'x-frame-options', 'referrer-policy', 'x-powered-by']));

  console.log('\n— CORS —');
  const allowed = await fetch(`${base}/api/profile`, { headers: { origin: 'https://app.exemplo.com' } });
  console.log('origem permitida   :', allowed.status, pick(allowed, ['access-control-allow-origin', 'access-control-allow-credentials', 'vary']));
  const evil = await fetch(`${base}/api/profile`, { headers: { origin: 'https://site-malicioso.com' } });
  console.log('origem não listada :', evil.status, pick(evil, ['access-control-allow-origin']), '← sem ACAO: o navegador bloqueia a LEITURA');
  const preflight = await fetch(`${base}/api/profile`, {
    method: 'OPTIONS',
    headers: { origin: 'https://app.exemplo.com', 'access-control-request-method': 'PUT', 'access-control-request-headers': 'content-type' },
  });
  console.log('preflight PUT      :', preflight.status, pick(preflight, ['access-control-allow-methods', 'access-control-allow-headers', 'access-control-max-age']));

  console.log('\n— Rate limit no login (3/min) —');
  for (let i = 1; i <= 5; i++) {
    const res = await fetch(`${base}/auth/login`, { method: 'POST' });
    console.log(`tentativa ${i}: ${res.status}`, pick(res, ['ratelimit-remaining', 'retry-after']));
  }
  server.close();
  server.closeAllConnections();
});
