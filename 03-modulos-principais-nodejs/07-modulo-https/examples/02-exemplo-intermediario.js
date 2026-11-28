/**
 * Exemplo 02 (intermediário) — Servidor HTTPS local com certificado autoassinado.
 *
 * 1. Gera chave + certificado (válido por 1 dia, SAN=localhost/127.0.0.1)
 *    em um diretório temporário, usando o openssl do sistema.
 * 2. Sobe um servidor HTTPS na porta aleatória.
 * 3. Cliente SEM a CA → rejeitado (correto!).
 * 4. Cliente COM a CA (opção `ca`) → aceito.
 * 5. Remove os arquivos temporários.
 */
import https from 'node:https';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { X509Certificate } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';

const run = promisify(execFile);
const dir = await mkdtemp(path.join(tmpdir(), 'tls-'));
const keyPath = path.join(dir, 'key.pem');
const certPath = path.join(dir, 'cert.pem');

try {
  try {
    await run('openssl', [
      'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1',
      '-keyout', keyPath, '-out', certPath,
      '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost,IP:127.0.0.1',
    ]);
  } catch (error) {
    console.log('openssl não disponível; gere os arquivos manualmente (ver README) e adapte o exemplo.');
    console.log('detalhe:', error.code ?? error.message);
    process.exit(0);
  }

  const [key, cert] = await Promise.all([readFile(keyPath), readFile(certPath)]);
  const info = new X509Certificate(cert);
  console.log('certificado gerado:', info.subject, '| SAN:', info.subjectAltName, '| até', info.validTo);

  const server = https.createServer({ key, cert, minVersion: 'TLSv1.2' }, (req, res) => {
    // req.socket é um tls.TLSSocket: dá acesso ao protocolo negociado.
    res.end(`olá via ${req.socket.getProtocol()} (cifra ${req.socket.getCipher().name})`);
  });
  await new Promise((r) => server.listen(0, 'localhost', r));
  const url = `https://localhost:${server.address().port}/`;

  const get = (target, options = {}) =>
    new Promise((resolve, reject) => {
      https
        .get(target, { ...options, agent: false }, (res) => {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (c) => (body += c));
          res.on('end', () => resolve(body));
        })
        .on('error', reject);
    });

  // Sem a CA: o certificado autoassinado NÃO é confiável → erro (comportamento seguro).
  await get(url).catch((e) => console.log('sem ca  →', e.code));

  // Com a CA: verificação ativa, mas confiando explicitamente neste certificado.
  console.log('com ca  →', await get(url, { ca: cert }));

  // Nome errado: o certificado vale para "localhost", não para "outro-nome.local".
  await get(url, { ca: cert, servername: 'outro-nome.local', headers: { host: 'outro-nome.local' } }).catch((e) =>
    console.log('nome ✖ →', e.code),
  );

  server.close();
} finally {
  await rm(dir, { recursive: true, force: true }); // nunca deixe chaves privadas para trás
}
