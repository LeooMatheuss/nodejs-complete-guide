/**
 * Solução 02 — Qual versão o npm instalaria?
 */
import assert from 'node:assert/strict';

const VERSION = /^(\d+)\.(\d+)\.(\d+)$/;
const parse = (v) => (VERSION.test(v) ? v.split('.').map(Number) : null);
const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** Converte "^X.Y.Z" | "~X.Y.Z" | "X.Y.Z" em [mínimo incluso, máximo excluso]. */
function bounds(single) {
  const m = /^([~^]?)(\d+)\.(\d+)\.(\d+)$/.exec(single.trim());
  if (!m) throw new TypeError(`intervalo não suportado: ${single}`);
  const [maj, min, pat] = m.slice(2).map(Number);
  const low = [maj, min, pat];
  if (m[1] === '') return [low, [maj, min, pat + 1]];
  if (m[1] === '~') return [low, [maj, min + 1, 0]];
  if (maj > 0) return [low, [maj + 1, 0, 0]];
  if (min > 0) return [low, [0, min + 1, 0]];
  return [low, [0, 0, pat + 1]];
}

export function maxSatisfying(versions, range) {
  const sets = range.split('||').map(bounds);
  let best = null;
  for (const raw of versions) {
    const v = parse(raw);
    if (!v) continue; // inválida ou pré-lançamento
    const ok = sets.some(([low, high]) => cmp(v, low) >= 0 && cmp(v, high) < 0);
    if (ok && (!best || cmp(v, parse(best)) > 0)) best = raw;
  }
  return best;
}

const registry = ['4.17.1', '4.21.2', '5.0.0-beta.3', '5.0.0', '5.0.1', '5.1.0', '5.10.0', '5.9.9', '6.0.0', 'lixo'];
assert.equal(maxSatisfying(registry, '^5.0.0'), '5.10.0');
assert.equal(maxSatisfying(registry, '~5.0.0'), '5.0.1');
assert.equal(maxSatisfying(registry, '^4.0.0'), '4.21.2');
assert.equal(maxSatisfying(registry, '^4.0.0 || ^6.0.0'), '6.0.0');
assert.equal(maxSatisfying(registry, '5.9.9'), '5.9.9');
assert.equal(maxSatisfying(registry, '^7.0.0'), null);
assert.equal(maxSatisfying(['0.2.3', '0.2.9', '0.3.0'], '^0.2.3'), '0.2.9');
console.log('✔ solução 02');
