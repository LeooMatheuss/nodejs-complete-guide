/**
 * Exemplo 02 (intermediário) — Lendo o corpo da requisição como stream.
 *
 * Rotas:
 *   POST /events   lê o corpo com os eventos 'data' e 'end'
 *   POST /async    lê o corpo com for await...of
 * Ambas aplicam limite de tamanho e validam JSON.
 */
import http from 'node:http';

const MAX_BODY = 1024; // 1 KB — pequeno de propósito para demonstrar o limite

// Estilo 1: eventos.
function readBodyWithEvents(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('corpo excede o limite'), { status: 413 }));
        req.destroy(); // para de receber dados
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// Estilo 2: async iteration — mais curto, mesmo efeito.
async function readBodyAsync(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw Object.assign(new Error('corpo excede o limite'), { status: 413 });
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'use POST' });
    if (!req.headers['content-type']?.startsWith('application/json')) {
      return sendJson(res, 415, { error: 'content-type deve ser application/json' });
    }
    const raw = req.url === '/events' ? await readBodyWithEvents(req) : await readBodyAsync(req);
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return sendJson(res, 400, { error: 'JSON inválido' });
    }
    sendJson(res, 200, { received: data, bytes: Buffer.byteLength(raw), via: req.url });
  } catch (error) {
    // Erros esperados têm status; os demais viram 500 sem expor detalhes.
    if (!res.headersSent) sendJson(res, error.status ?? 500, { error: error.status ? error.message : 'erro interno' });
  }
});

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const post = async (path, body, type = 'application/json') => {
    const res = await fetch(base + path, { method: 'POST', headers: { 'content-type': type }, body }).catch((e) => e);
    if (res instanceof Error) return console.log(`${path.padEnd(8)} → conexão encerrada pelo servidor (${res.cause?.code ?? res.message})`);
    console.log(`${path.padEnd(8)} → ${res.status} ${await res.text()}`);
  };

  await post('/events', JSON.stringify({ name: 'Ana' }));
  await post('/async', JSON.stringify({ items: [1, 2, 3] }));
  await post('/async', '{ inválido');
  await post('/async', 'texto', 'text/plain');
  await post('/async', JSON.stringify({ big: 'x'.repeat(5000) }));
  server.close();
  server.closeAllConnections();
});
