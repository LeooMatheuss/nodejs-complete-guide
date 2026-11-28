/**
 * Exercício 02 — Diagnóstico de erros TLS          Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `explainTlsError(error)` que recebe um erro de
 *   conexão HTTPS e devolve { category, action } com uma ação CORRETA e SEGURA.
 *
 * Objetivo: Saber reagir a falhas de TLS sem desligar a verificação.
 *
 * Requisitos — categorias por error.code:
 *   - 'untrusted'  : DEPTH_ZERO_SELF_SIGNED_CERT, SELF_SIGNED_CERT_IN_CHAIN,
 *                    UNABLE_TO_GET_ISSUER_CERT_LOCALLY
 *   - 'incomplete-chain': UNABLE_TO_VERIFY_LEAF_SIGNATURE
 *   - 'hostname'   : ERR_TLS_CERT_ALTNAME_INVALID
 *   - 'expired'    : CERT_HAS_EXPIRED
 *   - 'unknown'    : qualquer outro
 *   - `action` é um texto que NUNCA sugere rejectUnauthorized ou
 *     NODE_TLS_REJECT_UNAUTHORIZED (o teste verifica).
 *
 * Restrições:
 *   - Função pura, sem I/O.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: classificação correta e recomendações seguras.
 */
import assert from 'node:assert/strict';

export function explainTlsError(error) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const cases = {
  DEPTH_ZERO_SELF_SIGNED_CERT: 'untrusted',
  SELF_SIGNED_CERT_IN_CHAIN: 'untrusted',
  UNABLE_TO_GET_ISSUER_CERT_LOCALLY: 'untrusted',
  UNABLE_TO_VERIFY_LEAF_SIGNATURE: 'incomplete-chain',
  ERR_TLS_CERT_ALTNAME_INVALID: 'hostname',
  CERT_HAS_EXPIRED: 'expired',
  ECONNRESET: 'unknown',
};
for (const [code, category] of Object.entries(cases)) {
  const result = explainTlsError(Object.assign(new Error(code), { code }));
  assert.equal(result.category, category, code);
  assert.equal(typeof result.action, 'string');
  assert.ok(result.action.length > 10);
  assert.doesNotMatch(result.action, /rejectUnauthorized|NODE_TLS_REJECT_UNAUTHORIZED/i);
}
console.log('✔ exercício 02 concluído');
