// Serviço de arquivos estáticos: streaming, MIME, ETag/304 e proteção contra path traversal.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

/** Resolve o caminho pedido dentro de `root`, ou null se escapar dele. */
export function resolveSafePath(root, urlPathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPathname);
  } catch {
    return null; // codificação inválida
  }
  if (decoded.includes('\0')) return null;
  const target = path.resolve(root, `.${decoded.endsWith('/') ? `${decoded}index.html` : decoded}`);
  const rel = path.relative(root, target);
  return rel && !rel.startsWith('..') && !path.isAbsolute(rel) ? target : null;
}

/**
 * Tenta servir o arquivo. Devolve true se respondeu (200/304/403),
 * false se o arquivo não existe (para o chamador seguir para o 404).
 */
export async function serveStatic(req, res, { root, pathname }) {
  const filePath = resolveSafePath(root, pathname);
  if (!filePath) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' }).end('acesso negado');
    return true;
  }
  let info;
  try {
    info = await stat(filePath);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return false;
    throw error;
  }
  if (!info.isFile()) return false;

  const etag = `W/"${info.size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`;
  const headers = {
    'content-type': MIME_TYPES[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream',
    'content-length': info.size,
    'last-modified': info.mtime.toUTCString(),
    'cache-control': 'public, max-age=300',
    etag,
  };
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, { etag, 'cache-control': headers['cache-control'] }).end();
    return true;
  }
  res.writeHead(200, headers);
  if (req.method === 'HEAD') {
    res.end();
    return true;
  }
  try {
    await pipeline(createReadStream(filePath), res);
  } catch (error) {
    // Cliente desconectou no meio do download: não é um erro do servidor.
    if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw error;
  }
  return true;
}
