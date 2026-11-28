/**
 * Solução 01 — npm version
 *
 * Regra-chave: uma versão com pré-lançamento já "aponta" para a versão final.
 * Ex.: 1.3.0-beta.1 é um pré-lançamento DE 1.3.0; logo, "minor" apenas
 * remove o sufixo (se patch for 0), em vez de ir para 1.4.0.
 */
import assert from 'node:assert/strict';

const SEMVER = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

export function bumpVersion(version, type, preid = 'beta') {
  const m = SEMVER.exec(version);
  if (!m) throw new TypeError(`versão inválida: ${version}`);
  let [major, minor, patch] = m.slice(1, 4).map(Number);
  const pre = m[4];

  switch (type) {
    case 'major':
      if (!(pre && minor === 0 && patch === 0)) major++;
      return `${major}.0.0`;
    case 'minor':
      if (!(pre && patch === 0)) minor++;
      return `${major}.${minor}.0`;
    case 'patch':
      if (!pre) patch++;
      return `${major}.${minor}.${patch}`;
    case 'premajor':
      return `${major + 1}.0.0-${preid}.0`;
    case 'preminor':
      return `${major}.${minor + 1}.0-${preid}.0`;
    case 'prepatch':
      return `${major}.${minor}.${patch + 1}-${preid}.0`;
    case 'prerelease': {
      if (!pre) return `${major}.${minor}.${patch + 1}-${preid}.0`;
      const parts = pre.split('.');
      const last = parts.at(-1);
      if (/^\d+$/.test(last)) parts[parts.length - 1] = String(Number(last) + 1);
      else parts.push('0');
      return `${major}.${minor}.${patch}-${parts.join('.')}`;
    }
    default:
      throw new TypeError(`tipo de incremento desconhecido: ${type}`);
  }
}

const cases = [
  ['1.2.3', 'patch', '1.2.4'],
  ['1.2.4-beta.0', 'patch', '1.2.4'],
  ['1.2.3', 'minor', '1.3.0'],
  ['1.3.0-beta.1', 'minor', '1.3.0'],
  ['1.2.3', 'major', '2.0.0'],
  ['2.0.0-rc.0', 'major', '2.0.0'],
  ['1.2.3', 'prerelease', '1.2.4-beta.0'],
  ['1.2.4-beta.0', 'prerelease', '1.2.4-beta.1'],
  ['1.2.3', 'premajor', '2.0.0-beta.0'],
  ['1.2.3', 'preminor', '1.3.0-beta.0'],
  ['1.2.3', 'prepatch', '1.2.4-beta.0'],
];
for (const [from, type, expected] of cases) assert.equal(bumpVersion(from, type), expected, `${from} ${type}`);
assert.equal(bumpVersion('3.0.0', 'premajor', 'rc'), '4.0.0-rc.0');
assert.throws(() => bumpVersion('1.2', 'patch'), TypeError);
assert.throws(() => bumpVersion('1.2.3', 'mega'), TypeError);
console.log('✔ solução 01');
