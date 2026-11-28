import path from 'node:path';

// Configuração centralizada e validada (falha rápida na inicialização).
export function loadConfig(env = process.env) {
  const errors = [];
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65_535) errors.push('PORT inválida');
  const apiKeys = (env.API_KEYS ?? '').split(',').map((k) => k.trim()).filter(Boolean);
  if (apiKeys.length === 0) errors.push('API_KEYS deve conter ao menos uma chave');
  const rateLimitPerMinute = Number(env.RATE_LIMIT_PER_MINUTE ?? 120);
  if (!Number.isInteger(rateLimitPerMinute) || rateLimitPerMinute < 1) errors.push('RATE_LIMIT_PER_MINUTE inválido');
  const repository = env.REPOSITORY ?? 'file';
  if (!['file', 'memory'].includes(repository)) errors.push('REPOSITORY deve ser "file" ou "memory"');
  if (errors.length) throw new Error(`Configuração inválida: ${errors.join('; ')}`);

  const trust = env.TRUST_PROXY ?? 'false';
  return Object.freeze({
    port,
    host: env.HOST ?? '127.0.0.1',
    apiKeys,
    corsOrigins: (env.CORS_ORIGINS ?? '').split(',').map((o) => o.trim()).filter(Boolean),
    rateLimitPerMinute,
    repository,
    dataFile: path.resolve(env.DATA_FILE ?? path.join(import.meta.dirname, '..', 'data', 'tasks.json')),
    // 'false' | 'true' | número de saltos | lista de IPs/sub-redes
    trustProxy: trust === 'false' ? false : trust === 'true' ? true : /^\d+$/.test(trust) ? Number(trust) : trust,
  });
}
