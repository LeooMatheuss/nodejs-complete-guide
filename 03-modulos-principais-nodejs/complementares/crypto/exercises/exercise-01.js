/**
 * Exercício 01 — Tokens de redefinição de senha     Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente:
 *   - createResetToken(now = Date.now()): devolve { token, record } onde
 *     `token` vai por e-mail ao usuário e `record` é o que fica no banco:
 *     { tokenHash, expiresAt }. Validade: 15 minutos.
 *   - verifyResetToken(token, record, now = Date.now()): true/false.
 *
 * Objetivo: Aplicar CSPRNG + hash + comparação em tempo constante.
 *
 * Requisitos:
 *   - token com 32 bytes aleatórios em base64url.
 *   - O banco guarda apenas o SHA-256 do token (hex), nunca o token.
 *   - Comparação com timingSafeEqual.
 *   - Token expirado ou diferente → false.
 *
 * Restrições:
 *   - Somente node:crypto.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: o token em claro não é persistido; sem timing leak.
 */
import assert from 'node:assert/strict';

export function createResetToken(now = Date.now()) {
  // TODO
  throw new Error('Não implementado');
}

export function verifyResetToken(token, record, now = Date.now()) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const t0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const { token, record } = createResetToken(t0);
assert.match(token, /^[A-Za-z0-9_-]{43}$/);
assert.ok(!JSON.stringify(record).includes(token), 'o token em claro não pode ir para o banco');
assert.equal(record.expiresAt, t0 + 15 * 60_000);
assert.equal(verifyResetToken(token, record, t0 + 60_000), true);
assert.equal(verifyResetToken(token, record, t0 + 16 * 60_000), false);
assert.equal(verifyResetToken(createResetToken(t0).token, record, t0), false);
assert.equal(verifyResetToken('curto', record, t0), false);
console.log('✔ exercício 01 concluído');
