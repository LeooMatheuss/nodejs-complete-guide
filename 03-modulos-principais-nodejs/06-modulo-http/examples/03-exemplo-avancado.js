/**
 * Exemplo 03 (avançado) — Servidor de arquivos estáticos seguro.
 *
 * - Streaming do arquivo (não carrega tudo na memória) com stream.pipeline.
 * - Proteção contra path traversal.
 * - Cache condicional com ETag → 304 Not Modified.
 * - Cabeçalhos de segurança básicos.
 */
import http from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';

const PUBLIC_DIR = path.join(import.meta.dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json' };
const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff', // impede o navegador de "adivinhar" o tipo
  'x-frame-options': 'DENY', // impede embutir em iframes (clickjacking)
  'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'self'",
};

function send(res, status, text) {
  res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS });
  res.end(text);
}

const server = http.createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return send(res, 405, 'método não permitido');

  let requested;
  try {
    requested = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    return send(res, 400, 'URL malformada'); // ex.: "%E0%A4%A" inválido
  }
  if (requested.endsWith('/')) requested += 'index.html';

  const filePath = path.join(PUBLIC_DIR, requested);
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) return send(res, 403, 'acesso negado');

  let info;
  try {
    info = await stat(filePath);
    if (!info.isFile()) throw Object.assign(new Error(), { code: 'ENOENT' });
  } catch (error) {
    return error.code === 'ENOENT' ? send(res, 404, 'não encontrado') : send(res, 500, 'erro interno');
  }

  // ETag fraca derivada de tamanho + data de modificação.
  const etag = `W/"${info.size.toString(16)}-${info.mtimeMs.toString(16)}"`;
  const headers = {
    'content-type': MIME[path.extname(filePath)] ?? 'application/octet-stream',
    'content-length': info.size,
    'cache-control': 'public, max-age=60',
    etag,
    ...SECURITY_HEADERS,
  };
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, { etag, 'cache-control': headers['cache-control'] });
    return res.end();
  }
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();

  try {
    // pipeline encaminha erros e destrói os streams corretamente.
    await pipeline(createReadStream(filePath), res);
  } catch (error) {
    if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') console.error('falha no streaming:', error.message);
  }
});

const serve = process.argv.includes('--serve');
server.listen(serve ? 3000 : 0, async () => {
  const base = `http://localhost:${server.address().port}`;
  console.log(`servidor em ${base}`);
  if (serve) return;

  const show = async (label, path, headers = {}) => {
    const res = await fetch(base + path, { headers });
    const body = await res.text();
    console.log(`${label.padEnd(26)} ${path.padEnd(28)} → ${res.status} ${res.headers.get('content-type') ?? ''} (${body.length} bytes)`);
    return res;
  };

  const first = await show('primeiro acesso', '/');
  await show('com If-None-Match', '/', { 'if-none-match': first.headers.get('etag') });
  await show('css', '/style.css');
  await show('inexistente', '/nada.txt');
  // new URL já resolve "%2e%2e/" como "../" (vira /package.json → 404)...
  await show('traversal normalizado', '/%2e%2e/%2e%2e/package.json');
  // ...mas "%2f" (barra codificada) NÃO é normalizado: só a nossa checagem barra.
  await show('traversal com %2f', '/..%2f..%2fpackage.json');
  await show('URL malformada', '/%E0%A4%A');

  server.close();
  server.closeAllConnections();
});
