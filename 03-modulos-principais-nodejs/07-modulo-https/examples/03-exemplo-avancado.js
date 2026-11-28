// @requires-network
/**
 * Exemplo 03 (avançado) — HTTPS real e inspeção do certificado do servidor.
 *
 * Requer acesso à internet. Executa uma requisição para nodejs.org e mostra:
 * protocolo TLS, emissor e validade do certificado, e cadeia de confiança.
 */
import https from 'node:https';

const url = 'https://nodejs.org/dist/index.json';

const req = https.get(url, { timeout: 10_000 }, (res) => {
  const socket = res.socket;
  const cert = socket.getPeerCertificate(true); // true = inclui a cadeia
  console.log('status        :', res.statusCode);
  console.log('protocolo TLS :', socket.getProtocol());
  console.log('autorizado?   :', socket.authorized, socket.authorizationError ?? '');
  console.log('sujeito       :', cert.subject?.CN);
  console.log('emissor       :', cert.issuer?.O, '/', cert.issuer?.CN);
  console.log('válido até    :', cert.valid_to);

  // Percorre a cadeia até a raiz.
  const chain = [];
  for (let c = cert; c && !chain.includes(c.fingerprint256); c = c.issuerCertificate) {
    chain.push(c.fingerprint256);
    console.log('  cadeia →', c.subject?.CN ?? c.subject?.O);
    if (c.issuerCertificate === c) break; // raiz autoassinada
  }

  // Lê apenas o início da resposta (lista de versões do Node).
  let body = '';
  res.setEncoding('utf8');
  res.on('data', (chunk) => (body += chunk));
  res.on('end', () => {
    const releases = JSON.parse(body);
    const latestLts = releases.find((r) => r.lts);
    console.log('LTS mais recente publicada:', latestLts.version, `(${latestLts.lts})`);
  });
});
req.on('timeout', () => req.destroy(new Error('timeout')));
req.on('error', (e) => {
  console.error('falha de rede:', e.code ?? e.message);
  process.exitCode = 1;
});
