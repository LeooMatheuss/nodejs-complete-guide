/**
 * Solução 02 — Diagnóstico de erros TLS
 */
import assert from 'node:assert/strict';

const RULES = [
  {
    category: 'untrusted',
    codes: ['DEPTH_ZERO_SELF_SIGNED_CERT', 'SELF_SIGNED_CERT_IN_CHAIN', 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY'],
    action: 'Forneça a CA que assinou o certificado (opção `ca` ou NODE_EXTRA_CA_CERTS) ou use um certificado de CA pública.',
  },
  {
    category: 'incomplete-chain',
    codes: ['UNABLE_TO_VERIFY_LEAF_SIGNATURE'],
    action: 'Configure o servidor para enviar a cadeia completa (fullchain) com os certificados intermediários.',
  },
  {
    category: 'hostname',
    codes: ['ERR_TLS_CERT_ALTNAME_INVALID'],
    action: 'Acesse o host pelo nome presente no Subject Alternative Name ou emita um certificado que inclua esse nome.',
  },
  {
    category: 'expired',
    codes: ['CERT_HAS_EXPIRED'],
    action: 'Renove o certificado no servidor e automatize a renovação (ex.: ACME/Let\'s Encrypt); confira também o relógio do sistema.',
  },
];

export function explainTlsError(error) {
  const rule = RULES.find((r) => r.codes.includes(error?.code));
  return rule
    ? { category: rule.category, action: rule.action }
    : { category: 'unknown', action: `Erro não relacionado à validação do certificado (${error?.code ?? 'sem código'}); verifique rede e logs do servidor.` };
}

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
console.log('✔ solução 02');
