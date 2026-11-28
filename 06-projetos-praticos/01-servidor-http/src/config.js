// Configuração lida do ambiente uma única vez, validada e congelada.
import path from 'node:path';

export function loadConfig(env = process.env) {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65_535) throw new Error(`PORT inválida: ${env.PORT}`);
  return Object.freeze({
    port,
    host: env.HOST ?? '127.0.0.1',
    publicDir: path.resolve(env.PUBLIC_DIR ?? path.join(import.meta.dirname, '..', 'public')),
    logRequests: env.LOG_REQUESTS !== 'false',
  });
}
