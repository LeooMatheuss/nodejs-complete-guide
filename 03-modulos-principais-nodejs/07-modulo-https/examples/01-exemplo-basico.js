/**
 * Exemplo 01 (básico) — O que o Node já traz para TLS.
 *
 * Entrada:       nenhuma (não acessa a rede).
 * Processamento: inspeciona o repositório de CAs embutido e as configurações TLS padrão.
 * Saída:         quantidade de CAs, versões de TLS suportadas e uma CA de exemplo.
 */
import tls from 'node:tls';
import { X509Certificate } from 'node:crypto';

console.log('OpenSSL embutido        :', process.versions.openssl);
console.log('CAs raiz confiáveis     :', tls.rootCertificates.length, '(repositório da Mozilla embutido no Node)');
console.log('Versão TLS mínima padrão:', tls.DEFAULT_MIN_VERSION);
console.log('Versão TLS máxima padrão:', tls.DEFAULT_MAX_VERSION);

// X509Certificate (Node 15.6+) interpreta um certificado PEM.
const sample = new X509Certificate(tls.rootCertificates[0]);
console.log('\nPrimeira CA da lista:');
console.log('  sujeito  :', sample.subject.split('\n').find((l) => l.startsWith('CN=') || l.startsWith('O=')));
console.log('  válida até:', sample.validTo);
console.log('  é CA?     :', sample.ca);

console.log('\nCAs extras via NODE_EXTRA_CA_CERTS:', process.env.NODE_EXTRA_CA_CERTS ?? '(não definido)');
if (process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0') {
  console.warn('⚠ NODE_TLS_REJECT_UNAUTHORIZED=0 está definido: a verificação de certificados está DESLIGADA!');
}
