/**
 * Solução 01 — Expandindo intervalos
 */
import assert from 'node:assert/strict';

const RANGE = /^([~^]?)(\d+)\.(\d+)\.(\d+)$/;

export function expandRange(range) {
  const m = RANGE.exec(String(range).trim());
  if (!m) throw new TypeError(`intervalo não suportado: "${range}"`);
  const [, op, ...parts] = m;
  const [major, minor, patch] = parts.map(Number);
  const v = `${major}.${minor}.${patch}`;
  if (op === '') return `=${v}`;
  if (op === '~') return `>=${v} <${major}.${minor + 1}.0`;
  if (major > 0) return `>=${v} <${major + 1}.0.0`;
  if (minor > 0) return `>=${v} <0.${minor + 1}.0`;
  return `>=${v} <0.0.${patch + 1}`;
}

assert.equal(expandRange('^5.1.0'), '>=5.1.0 <6.0.0');
assert.equal(expandRange('^0.4.2'), '>=0.4.2 <0.5.0');
assert.equal(expandRange('^0.0.3'), '>=0.0.3 <0.0.4');
assert.equal(expandRange('~1.2.3'), '>=1.2.3 <1.3.0');
assert.equal(expandRange('~0.0.1'), '>=0.0.1 <0.1.0');
assert.equal(expandRange('2.0.1'), '=2.0.1');
for (const bad of ['^1.2', '>=1.0.0', 'latest', '']) assert.throws(() => expandRange(bad), TypeError);
console.log('✔ solução 01');
