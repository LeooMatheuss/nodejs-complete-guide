/**
 * Exercício 02 — Cookie assinado                    Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente createSigner(secret) que devolve { sign, unsign }:
 *   - sign(payload, { ttlSeconds, now }): serializa { data: payload, exp }
 *     em JSON → base64url, e acrescenta ".<assinatura HMAC-SHA256 base64url>".
 *   - unsign(cookie, { now }): devolve `payload` se a assinatura for válida e
 *     não estiver expirado; caso contrário, null.
 *
 * Objetivo: Garantir integridade de dados guardados no cliente.
 *
 * Requisitos:
 *   - Comparação de assinatura em tempo constante.
 *   - Qualquer alteração no conteúdo ou na assinatura → null.
 *   - Formato malformado (sem ".", base64 inválido, JSON inválido) → null, sem lançar.
 *   - Segredo diferente → null.
 *
 * Restrições:
 *   - Somente node:crypto. Lembre: assinar NÃO é cifrar (o conteúdo é legível).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: robustez contra entradas maliciosas.
 */
import assert from 'node:assert/strict';

export function createSigner(secret) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const now = 1_800_000_000;
const signer = createSigner('segredo-de-teste-com-tamanho-suficiente');
const cookie = signer.sign({ userId: 42, role: 'user' }, { ttlSeconds: 60, now });
assert.match(cookie, /^[\w-]+\.[\w-]+$/);
assert.deepEqual(signer.unsign(cookie, { now: now + 30 }), { userId: 42, role: 'user' });
assert.equal(signer.unsign(cookie, { now: now + 61 }), null);

const [body, sig] = cookie.split('.');
const forged = Buffer.from(JSON.stringify({ data: { userId: 42, role: 'admin' }, exp: now + 60 })).toString('base64url');
assert.equal(signer.unsign(`${forged}.${sig}`, { now }), null);
assert.equal(signer.unsign(`${body}.${sig.slice(0, -2)}xx`, { now }), null);
assert.equal(createSigner('outro-segredo').unsign(cookie, { now }), null);
for (const junk of ['', 'semponto', '.', 'a.b', '%%%.###']) assert.equal(signer.unsign(junk, { now }), null);
console.log('✔ exercício 02 concluído');
