/**
 * Exercício 01 — API key e erros padronizados       Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente:
 *   - requireApiKey(validKeys): middleware que lê o cabeçalho `x-api-key` e
 *     permite a requisição se a chave estiver em `validKeys` (array de strings).
 *     Ausente → erro 401 code 'MISSING_API_KEY'; inválida → 401 'INVALID_API_KEY'.
 *     Define req.client = índice da chave válida (para logs).
 *   - errorHandler(): responde { error: { code, message } } com err.status
 *     (padrão 500 e code 'INTERNAL', mensagem genérica para 5xx).
 *
 * Objetivo: Middlewares reutilizáveis e erros encaminhados com next(err).
 *
 * Requisitos:
 *   - Comparação em tempo constante (crypto.timingSafeEqual). Atenção ao
 *     tamanho diferente (timingSafeEqual lança RangeError): compare os HASHES
 *     SHA-256 das chaves.
 *   - O middleware NÃO responde diretamente: usa next(err).
 *
 * Restrições:
 *   - Sem bibliotecas além do Express.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: segurança da comparação e formato do erro.
 */
import assert from 'node:assert/strict';
import express from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';

export function requireApiKey(validKeys) {
  // TODO
  throw new Error('Não implementado');
}

export function errorHandler() {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const app = express();
app.get('/data', requireApiKey(['chave-alfa-123', 'chave-beta-456']), (req, res) => res.json({ client: req.client }));
app.get('/boom', () => { throw new Error('segredo interno'); });
app.use(errorHandler());
const server = app.listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}`;
const get = async (path, key) => {
  const res = await fetch(base + path, { headers: key ? { 'x-api-key': key } : {} });
  return { status: res.status, body: await res.json() };
};
try {
  assert.deepEqual(await get('/data', 'chave-beta-456'), { status: 200, body: { client: 1 } });
  assert.deepEqual(await get('/data'), { status: 401, body: { error: { code: 'MISSING_API_KEY', message: (await get('/data')).body.error.message } } });
  assert.equal((await get('/data', 'x')).body.error.code, 'INVALID_API_KEY');
  assert.equal((await get('/data', 'chave-alfa-1234')).status, 401);
  const boom = await get('/boom');
  assert.equal(boom.status, 500);
  assert.equal(boom.body.error.code, 'INTERNAL');
  assert.ok(!JSON.stringify(boom.body).includes('segredo'));
  console.log('✔ exercício 01 concluído');
} finally {
  server.close();
  server.closeAllConnections();
}
