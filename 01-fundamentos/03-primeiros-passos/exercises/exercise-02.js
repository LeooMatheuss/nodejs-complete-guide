/**
 * Exercício 02 — Configuração tipada por esquema   Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `loadEnv(schema, env)` que lê variáveis de ambiente
 *   segundo um esquema declarativo e devolve um objeto tipado e congelado.
 *
 * Objetivo: Centralizar e validar configuração (padrão 12-Factor).
 *
 * Requisitos:
 *   - Cada entrada do esquema: { type: 'string'|'number'|'boolean', default?, required? }.
 *   - number: deve ser finito; boolean: aceita "true"/"false"/"1"/"0" (case-insensitive).
 *   - Variável ausente usa `default`; ausente e `required` sem default → erro.
 *   - Coletar TODOS os erros e lançar um único Error cuja propriedade
 *     `errors` é um array de strings (uma por variável problemática).
 *   - O objeto devolvido deve estar congelado (Object.isFrozen).
 *
 * Restrições:
 *   - Não leia process.env diretamente dentro de loadEnv (use o parâmetro).
 *   - Sem bibliotecas.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: conversões corretas, agregação de erros, imutabilidade.
 */
import assert from 'node:assert/strict';

export function loadEnv(schema, env) {
  // TODO: implemente aqui
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const schema = {
  PORT: { type: 'number', default: 3000 },
  DEBUG: { type: 'boolean', default: false },
  DB_URL: { type: 'string', required: true },
  RETRIES: { type: 'number', default: 3 },
};
const cfg = loadEnv(schema, { DB_URL: 'postgres://localhost/app', DEBUG: 'TRUE', RETRIES: '5' });
assert.deepEqual({ ...cfg }, { PORT: 3000, DEBUG: true, DB_URL: 'postgres://localhost/app', RETRIES: 5 });
assert.ok(Object.isFrozen(cfg));
assert.throws(
  () => loadEnv(schema, { PORT: 'abc', DEBUG: 'talvez' }),
  (error) => Array.isArray(error.errors) && error.errors.length === 3,
);
console.log('✔ exercício 02 concluído');
