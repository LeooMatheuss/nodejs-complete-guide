/**
 * Exemplo 02 (intermediário) — Configuração por variáveis de ambiente.
 *
 * Entrada:  process.env (PORT, LOG_LEVEL, ENABLE_CACHE, API_TOKEN).
 *   PORT=8080 LOG_LEVEL=warn ENABLE_CACHE=true node examples/02-exemplo-intermediario.js
 * Processamento: converte strings em tipos, aplica padrões, valida e coleta
 *   TODOS os erros antes de falhar (melhor experiência para quem configura).
 * Saída: configuração mascarada (sem expor segredos) ou lista de erros.
 */

/** Lê a configuração. Recebe `env` por parâmetro para facilitar testes. */
export function loadConfig(env) {
  const errors = [];

  const port = Number(env.PORT ?? '3000');
  if (!Number.isInteger(port) || port < 1 || port > 65_535) errors.push(`PORT inválida: "${env.PORT}"`);

  const logLevel = env.LOG_LEVEL ?? 'info';
  if (!['error', 'warn', 'info', 'debug'].includes(logLevel)) errors.push(`LOG_LEVEL inválido: "${logLevel}"`);

  // Booleanos: só "true"/"1" são verdadeiros. Lembre: Boolean("false") === true!
  const enableCache = ['true', '1'].includes(String(env.ENABLE_CACHE ?? 'false').toLowerCase());

  const apiToken = env.API_TOKEN ?? null; // opcional neste exemplo

  if (errors.length) {
    const error = new Error(`Configuração inválida:\n  - ${errors.join('\n  - ')}`);
    error.code = 'ERR_INVALID_CONFIG';
    throw error;
  }
  return Object.freeze({ port, logLevel, enableCache, apiToken });
}

/** Mascara segredos para logs: mostra só os 4 últimos caracteres. */
const mask = (secret) => (secret ? `${'*'.repeat(Math.max(secret.length - 4, 0))}${secret.slice(-4)}` : '(não definido)');

try {
  const config = loadConfig(process.env);
  console.log('Configuração carregada:', { ...config, apiToken: mask(config.apiToken) });
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

// Demonstração de falha com ambiente inválido (sem afetar o código de saída):
try {
  loadConfig({ PORT: '99999', LOG_LEVEL: 'verbose' });
} catch (error) {
  console.log(`\nExemplo de falha rápida (${error.code}):\n${error.message}`);
}
