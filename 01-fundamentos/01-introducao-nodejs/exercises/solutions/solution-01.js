/**
 * Solução 01 — Relatório do runtime
 *
 * Decisões:
 *   - process.versions.node já vem sem o "v" (diferente de process.version).
 *   - Boolean(process.release.lts) converte o codinome (string) ou undefined.
 */
import assert from 'node:assert/strict';

export function getRuntimeReport() {
  const { node, v8 } = process.versions;
  return {
    node,
    v8,
    platform: process.platform,
    isLts: Boolean(process.release.lts),
    majorVersion: Number.parseInt(node.split('.')[0], 10),
  };
}

const report = getRuntimeReport();
assert.equal(typeof report.node, 'string');
assert.match(report.node, /^\d+\.\d+\.\d+$/);
assert.equal(typeof report.v8, 'string');
assert.equal(report.platform, process.platform);
assert.equal(typeof report.isLts, 'boolean');
assert.equal(report.majorVersion, Number(process.versions.node.split('.')[0]));
console.log('✔ solução 01', report);
