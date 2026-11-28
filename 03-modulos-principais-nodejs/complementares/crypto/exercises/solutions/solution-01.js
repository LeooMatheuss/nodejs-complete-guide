/**
 * Solução 01 — Tokens de redefinição de senha
 *
 * Por que guardar só o hash? Se o banco vazar, os tokens ativos não podem ser
 * usados. SHA-256 (rápido) é adequado aqui porque o token já tem 256 bits de
 * entropia — não é uma senha escolhida por humanos.
 */
import assert from 'node:assert/strict';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';

const TTL_MS = 15 * 60_000;
const sha256 = (value) => createHash('sha256').update(value).digest();

export function createResetToken(now = Date.now()) {
  const token = randomBytes(32).toString('base64url');
  return { token, record: { tokenHash: sha256(token).toString('hex'), expiresAt: now + TTL_MS } };
}

export function verifyResetToken(token, record, now = Date.now()) {
  if (now > record.expiresAt) return false;
  // Ambos têm 32 bytes (hash), então timingSafeEqual nunca lança por tamanho.
  return timingSafeEqual(sha256(String(token)), Buffer.from(record.tokenHash, 'hex'));
}

const t0 = Date.UTC(2026, 0, 1, 12, 0, 0);
const { token, record } = createResetToken(t0);
assert.match(token, /^[A-Za-z0-9_-]{43}$/);
assert.ok(!JSON.stringify(record).includes(token), 'o token em claro não pode ir para o banco');
assert.equal(record.expiresAt, t0 + 15 * 60_000);
assert.equal(verifyResetToken(token, record, t0 + 60_000), true);
assert.equal(verifyResetToken(token, record, t0 + 16 * 60_000), false);
assert.equal(verifyResetToken(createResetToken(t0).token, record, t0), false);
assert.equal(verifyResetToken('curto', record, t0), false);
console.log('✔ solução 01');
