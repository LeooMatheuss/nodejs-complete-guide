/**
 * Exemplo 03 (avançado) — AES-256-GCM e assinaturas Ed25519.
 */
import { createCipheriv, createDecipheriv, randomBytes, generateKeyPairSync, sign, verify } from 'node:crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // recomendado para GCM
const TAG_LENGTH = 16;

/** Cifra texto e devolve base64(iv | tag | ciphertext). `aad` = dados autenticados não cifrados. */
export function encrypt(plaintext, key, aad = '') {
  const iv = randomBytes(IV_LENGTH); // NOVO a cada mensagem
  const cipher = createCipheriv(ALGORITHM, key, iv, { authTagLength: TAG_LENGTH });
  cipher.setAAD(Buffer.from(aad));
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString('base64');
}

export function decrypt(payload, key, aad = '') {
  const data = Buffer.from(payload, 'base64');
  const iv = data.subarray(0, IV_LENGTH);
  const tag = data.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const ciphertext = data.subarray(IV_LENGTH + TAG_LENGTH);
  const decipher = createDecipheriv(ALGORITHM, key, iv, { authTagLength: TAG_LENGTH });
  decipher.setAAD(Buffer.from(aad));
  decipher.setAuthTag(tag);
  // final() lança erro se a tag não conferir (dados ou AAD adulterados).
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
}

// Em produção a chave vem de um cofre/KMS ou de variável de ambiente (32 bytes).
const key = randomBytes(32);
const userId = 'user-42'; // AAD: vincula o dado cifrado ao seu dono

console.log('— AES-256-GCM —');
const secret = encrypt('CPF 123.456.789-09', key, userId);
console.log('cifrado            :', secret);
console.log('decifrado          :', decrypt(secret, key, userId));
console.log('mesmo texto 2x     :', encrypt('igual', key) !== encrypt('igual', key), '(IVs diferentes)');

const tampered = Buffer.from(secret, 'base64');
tampered[tampered.length - 1] ^= 0x01; // altera 1 bit do texto cifrado
for (const [label, fn] of [
  ['dado adulterado', () => decrypt(tampered.toString('base64'), key, userId)],
  ['AAD errada', () => decrypt(secret, key, 'user-99')],
  ['chave errada', () => decrypt(secret, randomBytes(32), userId)],
]) {
  try {
    fn();
  } catch (error) {
    console.log(`${label.padEnd(19)}: rejeitado (${error.message})`);
  }
}

console.log('\n— Assinatura Ed25519 (chave pública) —');
const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const document = Buffer.from(JSON.stringify({ invoice: 1001, total: 250 }));
const signature = sign(null, document, privateKey); // Ed25519: algoritmo implícito (null)
console.log('assinatura         :', signature.toString('base64url').slice(0, 40) + '…');
console.log('verifica original  :', verify(null, document, publicKey, signature));
console.log('verifica alterado  :', verify(null, Buffer.from(document.toString().replace('250', '25')), publicKey, signature));
