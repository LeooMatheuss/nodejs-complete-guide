/**
 * Solução 01 — Comparando versões
 *
 * Estratégia: validar com regex, converter cada parte para número e comparar
 * da esquerda para a direita (major tem precedência sobre minor, etc.).
 */
import assert from 'node:assert/strict';

const VERSION = /^v?(\d+)\.(\d+)\.(\d+)$/;

function parse(version) {
  const match = VERSION.exec(String(version).trim());
  if (!match) throw new TypeError(`Versão inválida: "${version}"`);
  return match.slice(1).map(Number);
}

export function compareVersions(a, b) {
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  }
  return 0;
}

assert.equal(compareVersions('22.1.0', '22.1.0'), 0);
assert.equal(compareVersions('v22.1.0', '22.1.0'), 0);
assert.equal(compareVersions('10.0.0', '9.9.9'), 1);
assert.equal(compareVersions('20.11.1', '20.9.0'), 1);
assert.equal(compareVersions('18.0.0', '18.0.1'), -1);
assert.throws(() => compareVersions('22.1', '22.1.0'), TypeError);
assert.throws(() => compareVersions('abc', '1.0.0'), TypeError);
console.log('✔ solução 01');
