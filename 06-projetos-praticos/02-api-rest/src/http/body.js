// Leitura segura do corpo JSON: limite de tamanho, content-type e parse.
import { HttpError, badRequest } from './errors.js';

export async function readJson(req, { limit = 100 * 1024 } = {}) {
  const type = req.headers['content-type'] ?? '';
  if (!type.toLowerCase().startsWith('application/json')) {
    throw new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'content-type deve ser application/json');
  }
  const declared = Number(req.headers['content-length']);
  if (declared > limit) throw new HttpError(413, 'PAYLOAD_TOO_LARGE', `corpo excede ${limit} bytes`);

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new HttpError(413, 'PAYLOAD_TOO_LARGE', `corpo excede ${limit} bytes`);
    chunks.push(chunk);
  }
  if (size === 0) throw badRequest('corpo vazio');
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw badRequest('JSON malformado');
  }
}
