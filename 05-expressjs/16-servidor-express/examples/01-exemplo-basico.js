/**
 * Exemplo 01 (básico) — Primeira aplicação Express.
 *
 *   GET  /                       → texto
 *   GET  /greet/:name?lang=en    → params + query
 *   POST /echo                   → body JSON (express.json)
 *
 * Executar e manter no ar: node examples/01-exemplo-basico.js --serve
 */
import express from 'express';

const app = express();
app.use(express.json()); // sem isso, req.body seria undefined (Express 5)

app.get('/', (req, res) => {
  res.send('Olá, Express!'); // content-type text/html; charset=utf-8
});

app.get('/greet/:name', (req, res) => {
  const { name } = req.params; // parte variável do caminho
  const lang = req.query.lang ?? 'pt'; // query string: ?lang=en
  const greeting = lang === 'en' ? `Hello, ${name}!` : `Olá, ${name}!`;
  res.json({ greeting, lang });
});

app.post('/echo', (req, res) => {
  res.status(201).json({ received: req.body, contentType: req.get('content-type') });
});

const serve = process.argv.includes('--serve');
const server = app.listen(serve ? 3000 : 0, async () => {
  const base = `http://localhost:${server.address().port}`;
  console.log(`Express ouvindo em ${base}`);
  if (serve) return;

  const show = async (label, res) => console.log(`${label.padEnd(30)} → ${res.status} ${(await res.text()).replace(/\s+/g, " ").slice(0, 90)}`);
  await show('GET /', await fetch(`${base}/`));
  await show('GET /greet/Ana', await fetch(`${base}/greet/Ana`));
  await show('GET /greet/Bob?lang=en', await fetch(`${base}/greet/Bob?lang=en`));
  await show('POST /echo', await fetch(`${base}/echo`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ hello: 'world' }) }));
  await show('GET /nao-existe (404 padrão)', await fetch(`${base}/nao-existe`));
  server.close();
  server.closeAllConnections();
});
