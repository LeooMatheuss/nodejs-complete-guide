/**
 * Exercício 01 — Inspecionando certificados         Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `describeCertificate(pem, now = new Date())` que
 *   devolve { subjectCN, isCA, daysRemaining, expired, names }.
 *
 * Objetivo: Usar crypto.X509Certificate para automatizar checagens de
 *   certificados (ex.: alerta de vencimento).
 *
 * Requisitos:
 *   - subjectCN: valor do CN do sujeito (ou null).
 *   - names: lista de DNS/IP do subjectAltName, ex.: ['DNS:localhost'].
 *   - daysRemaining: inteiro (Math.floor) de dias até validTo; negativo se vencido.
 *   - expired: boolean.
 *
 * Restrições:
 *   - Use node:crypto (X509Certificate). Sem bibliotecas.
 *
 * Resultado esperado: os testes (que usam uma CA raiz embutida no Node) passam.
 *
 * Critérios de avaliação: parsing correto dos campos e cálculo de datas.
 */
import assert from 'node:assert/strict';
import tls from 'node:tls';
import { X509Certificate } from 'node:crypto';

export function describeCertificate(pem, now = new Date()) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
console.log('✔ exercício 01 concluído', info);
