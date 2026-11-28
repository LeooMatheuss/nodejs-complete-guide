/**
 * Exemplo 02 (intermediário) — Senhas com scrypt e webhooks com HMAC.
 */
import { scrypt, randomBytes, timingSafeEqual, createHmac } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KEYLEN = 64;
// N=2^15 é um custo moderno razoável; exige maxmem maior que o padrão (32 MiB).
const PARAMS = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password.normalize('NFKC'), salt, KEYLEN, PARAMS);
  return `scrypt$${PARAMS.N}$${PARAMS.r}$${PARAMS.p}$${salt.toString('base64')}$${key.toString('base64')}`;
}

export async function verifyPassword(password, stored) {
  const [algo, N, r, p, saltB64, keyB64] = stored.split('$');
  if (algo !== 'scrypt') throw new Error('formato de hash desconhecido');
  const expected = Buffer.from(keyB64, 'base64');
  const actual = await scryptAsync(password.normalize('NFKC'), Buffer.from(saltB64, 'base64'), expected.length, {
    N: Number(N), r: Number(r), p: Number(p), maxmem: PARAMS.maxmem,
  });
  return timingSafeEqual(actual, expected);
}

console.log('— Senhas —');
const t = performance.now();
const stored = await hashPassword('correct horse battery staple');
console.log('hash armazenável :', stored.slice(0, 60) + '…');
console.log(`custo            : ${(performance.now() - t).toFixed(0)} ms (lento de propósito)`);
console.log('senha correta    :', await verifyPassword('correct horse battery staple', stored));
console.log('senha errada     :', await verifyPassword('correct horse battery stapler', stored));
console.log('mesma senha, outro hash (salt):', (await hashPassword('correct horse battery staple')) !== stored);

// ——— Webhooks ———
// O provedor assina `${timestamp}.${corpo}` com um segredo compartilhado e envia
// o resultado em um cabeçalho. Nós recalculamos e comparamos em tempo constante.
const WEBHOOK_SECRET = randomBytes(32); // em produção: variável de ambiente
const TOLERANCE_S = 300; // rejeita assinaturas com mais de 5 min (anti-replay)

function sign(body, timestamp, secret = WEBHOOK_SECRET) {
  return createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
}

export function verifyWebhook({ body, timestamp, signature }, now = Math.floor(Date.now() / 1000)) {
  if (Math.abs(now - Number(timestamp)) > TOLERANCE_S) return { ok: false, reason: 'timestamp fora da janela' };
  const expected = Buffer.from(sign(body, timestamp), 'hex');
  const received = Buffer.from(String(signature), 'hex');
  if (received.length !== expected.length) return { ok: false, reason: 'assinatura com tamanho inválido' };
  return timingSafeEqual(received, expected) ? { ok: true } : { ok: false, reason: 'assinatura inválida' };
}

console.log('\n— Webhooks —');
const body = JSON.stringify({ event: 'payment.succeeded', amount: 4990 });
const ts = Math.floor(Date.now() / 1000);
const signature = sign(body, ts);
console.log('legítimo        :', verifyWebhook({ body, timestamp: ts, signature }));
console.log('corpo alterado  :', verifyWebhook({ body: body.replace('4990', '1'), timestamp: ts, signature }));
console.log('replay (1h)     :', verifyWebhook({ body, timestamp: ts - 3600, signature: sign(body, ts - 3600) }));
console.log('lixo            :', verifyWebhook({ body, timestamp: ts, signature: 'abc' }));
