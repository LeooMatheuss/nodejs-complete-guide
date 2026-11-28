/**
 * Solução 02 — Cookie assinado
 */
import assert from 'node:assert/strict';
import { createHmac, timingSafeEqual } from 'node:crypto';

export function createSigner(secret) {
  const mac = (text) => createHmac('sha256', secret).update(text).digest();

  function sign(payload, { ttlSeconds = 3600, now = Math.floor(Date.now() / 1000) } = {}) {
    const body = Buffer.from(JSON.stringify({ data: payload, exp: now + ttlSeconds })).toString('base64url');
    return `${body}.${mac(body).toString('base64url')}`;
  }

  function unsign(cookie, { now = Math.floor(Date.now() / 1000) } = {}) {
    if (typeof cookie !== 'string') return null;
    const dot = cookie.lastIndexOf('.');
    if (dot <= 0) return null;
    const body = cookie.slice(0, dot);
    const received = Buffer.from(cookie.slice(dot + 1), 'base64url');
    const expected = mac(body);
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;
    try {
      const { data, exp } = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
      return typeof exp === 'number' && now <= exp ? data : null;
    } catch {
      return null;
    }
  }

  return { sign, unsign };
}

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
console.log('✔ solução 02');
