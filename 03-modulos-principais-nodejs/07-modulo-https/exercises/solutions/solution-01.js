/**
 * Solução 01 — Inspecionando certificados
 */
import assert from 'node:assert/strict';
import tls from 'node:tls';
import { X509Certificate } from 'node:crypto';

const DAY_MS = 86_400_000;

export function describeCertificate(pem, now = new Date()) {
  const cert = new X509Certificate(pem);
  // subject vem como linhas "CHAVE=valor".
  const cnLine = cert.subject.split('\n').find((line) => line.startsWith('CN='));
  const validTo = new Date(cert.validTo);
  const daysRemaining = Math.floor((validTo.getTime() - now.getTime()) / DAY_MS);
  return {
    subjectCN: cnLine ? cnLine.slice(3) : null,
    isCA: cert.ca,
    daysRemaining,
    expired: now > validTo,
    names: cert.subjectAltName ? cert.subjectAltName.split(', ') : [],
  };
}

const pem = tls.rootCertificates.find((c) => new X509Certificate(c).subject.includes('CN='));
const cert = new X509Certificate(pem);
const info = describeCertificate(pem);
assert.equal(info.isCA, true);
assert.equal(typeof info.subjectCN, 'string');
assert.ok(Array.isArray(info.names));
const future = new Date(new Date(cert.validTo).getTime() + 10 * 86_400_000);
const later = describeCertificate(pem, future);
assert.equal(later.expired, true);
assert.ok(later.daysRemaining <= -10 && later.daysRemaining >= -11);
console.log('✔ solução 01', info);
