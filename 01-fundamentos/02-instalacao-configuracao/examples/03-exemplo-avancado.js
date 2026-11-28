/**
 * Exemplo 03 (avançado) — Carregando .env sem dependências.
 *
 * Entrada:       examples/.env.example (valores fictícios).
 * Processamento: interpreta o arquivo com util.parseEnv, aplica as variáveis
 *                sem sobrescrever o ambiente real e valida/converte os tipos.
 * Saída:         configuração final tipada.
 *
 * Alternativas nativas:
 *   node --env-file=examples/.env.example examples/03-exemplo-avancado.js
 *   process.loadEnvFile('caminho/.env')
 */
import { readFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import path from 'node:path';

const envPath = path.join(import.meta.dirname, '.env.example');

const content = await readFile(envPath, 'utf8');
const parsed = parseEnv(content);
for (const [key, value] of Object.entries(parsed)) {
  // O ambiente real tem prioridade sobre o arquivo.
  if (!(key in process.env)) process.env[key] = value;
}

/** Converte e valida as variáveis — process.env só contém strings. */
function buildConfig(env) {
  const port = Number(env.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error(`PORT inválida: "${env.PORT}"`);
  }
  const levels = ['error', 'warn', 'info', 'debug'];
  const logLevel = env.LOG_LEVEL ?? 'info';
  if (!levels.includes(logLevel)) throw new Error(`LOG_LEVEL deve ser um de: ${levels.join(', ')}`);

  return Object.freeze({
    appName: env.APP_NAME ?? 'app',
    port,
    logLevel,
    featureFlags: (env.FEATURE_FLAGS ?? '').split(',').filter(Boolean),
  });
}

console.log('Variáveis lidas do arquivo:', Object.keys(parsed).join(', '));
console.log('Configuração final       :', buildConfig(process.env));
