/**
 * Exemplo 01 (básico) — Aleatoriedade segura e hashes.
 */
import { randomUUID, randomBytes, randomInt, createHash, getHashes } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';

console.log('— Aleatoriedade —');
console.log('randomUUID()             :', randomUUID());
console.log('token de API (32 bytes)  :', randomBytes(32).toString('base64url')); // seguro para URLs
console.log('código de 6 dígitos      :', String(randomInt(0, 1_000_000)).padStart(6, '0')); // sem viés de módulo
console.log('Math.random (NÃO seguro) :', Math.random(), '← previsível; nunca use para tokens');

console.log('\n— Hashes —');
const text = 'Node.js';
for (const algorithm of ['md5', 'sha1', 'sha256', 'sha512']) {
  const digest = createHash(algorithm).update(text).digest('hex');
  const note = ['md5', 'sha1'].includes(algorithm) ? ' (inseguro para segurança)' : '';
  console.log(`${algorithm.padEnd(7)} ${digest.slice(0, 32)}…${note}`);
}
// Efeito avalanche: uma letra muda o hash inteiro.
console.log('sha256("Node.js") :', createHash('sha256').update('Node.js').digest('hex').slice(0, 24));
console.log('sha256("node.js") :', createHash('sha256').update('node.js').digest('hex').slice(0, 24));
console.log('algoritmos disponíveis:', getHashes().length);

// Checksum de arquivo com stream: não carrega o arquivo na memória.
const hash = createHash('sha256');
await pipeline(createReadStream(import.meta.filename), hash);
console.log('\nSHA-256 deste arquivo:', hash.digest('hex'));
