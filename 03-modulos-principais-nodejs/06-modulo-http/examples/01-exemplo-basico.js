/**
 * Exemplo 01 (básico) — Servidor com rotas, query string, status e cabeçalhos.
 *
 * Rotas:
 *   GET  /health                 → 200 { status }
 *   GET  /products?category=x    → 200 lista filtrada
 *   GET  /products/:id           → 200 | 404
 *   POST /products               → 405 com cabeçalho Allow (somente leitura aqui)
 *   *                            → 404
 */
import http from 'node:http';

const products = [
  { id: 1, name: 'Teclado', category: 'perifericos', price: 199.9 },
  { id: 2, name: 'Monitor', category: 'video', price: 1299 },
  { id: 3, name: 'Mouse', category: 'perifericos', price: 89.9 },
];

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body), // bytes, não caracteres!
    ...extraHeaders,
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  // req.url é só o caminho + query ("/products?category=video").
  // new URL precisa de uma base para montar uma URL absoluta.
  const url = new URL(req.url, 'http://localhost');
  const segments = url.pathname.split('/').filter(Boolean); // ["products", "2"]

  if (url.pathname === '/health') return sendJson(res, 200, { status: 'ok', uptime: process.uptime() });

  if (segments[0] === 'products') {
    if (req.method !== 'GET') return sendJson(res, 405, { error: 'método não permitido' }, { allow: 'GET' });

    if (segments.length === 1) {
      const category = url.searchParams.get('category');
      const result = category ? products.filter((p) => p.category === category) : products;
      return sendJson(res, 200, { data: result, total: result.length });
    }
    const id = Number(segments[1]);
    const product = products.find((p) => p.id === id);
    return product ? sendJson(res, 200, product) : sendJson(res, 404, { error: `produto ${segments[1]} não encontrado` });
  }

  sendJson(res, 404, { error: 'rota não encontrada' });
});

const serve = process.argv.includes('--serve');
server.listen(serve ? 3000 : 0, async () => {
  const base = `http://localhost:${server.address().port}`;
  console.log(`servidor em ${base}`);
  if (serve) return;

  const requests = [
    ['GET', '/health'],
    ['GET', '/products?category=perifericos'],
    ['GET', '/products/2'],
    ['GET', '/products/99'],
    ['POST', '/products'],
    ['GET', '/nada'],
  ];
  for (const [method, path] of requests) {
    const res = await fetch(base + path, { method });
    const allow = res.headers.get('allow');
    console.log(`${method.padEnd(4)} ${path.padEnd(32)} → ${res.status}${allow ? ` (Allow: ${allow})` : ''} ${await res.text()}`);
  }
  server.close();
  server.closeAllConnections();
});
