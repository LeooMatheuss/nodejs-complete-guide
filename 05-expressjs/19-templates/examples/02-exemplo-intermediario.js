/**
 * Exemplo 02 (intermediário) — Layout, partials, laços, condicionais e arquivos estáticos.
 */
import express from 'express';
import path from 'node:path';
import { renderFile } from './engine/mini-engine.js';

const app = express();
app.engine('html', renderFile);
app.set('views', path.join(import.meta.dirname, 'views'));
app.set('view engine', 'html');
app.locals.siteName = 'Loja Exemplo';
app.locals.year = new Date().getFullYear();

// Arquivos estáticos com cache de 1 hora e sem listar diretórios.
app.use(express.static(path.join(import.meta.dirname, 'public'), { maxAge: '1h', index: false }));

const catalog = [
  { name: 'Teclado <mecânico>', price: '199,90' },
  { name: 'Monitor 27"', price: '1.299,00' },
];

app.get('/products', (req, res) => {
  res.locals.user = req.query.user ? { name: req.query.user } : null; // simula sessão
  res.render('products', { title: 'Produtos', products: catalog, layout: 'layout' });
});

app.get('/empty', (req, res) => res.render('products', { title: 'Vazio', products: [], layout: 'layout' }));

app.use((req, res) => res.status(404).render('not-found', { title: '404', path: req.originalUrl, layout: 'layout' }));

const server = app.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  for (const p of ['/products?user=Ana', '/empty', '/nao-existe?<b>x</b>']) {
    const res = await fetch(base + p);
    const html = await res.text();
    console.log(`\n=== GET ${p} → ${res.status}`);
    console.log(html.replace(/\n\s*\n/g, '\n').trim());
  }
  const css = await fetch(`${base}/style.css`);
  console.log(`\n=== GET /style.css → ${css.status} cache-control: ${css.headers.get('cache-control')}`);
  server.close();
  server.closeAllConnections();
});
