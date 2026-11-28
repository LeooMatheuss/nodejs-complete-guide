/**
 * Exemplo 02 (intermediário) — Implementação didática de `satisfies`.
 *
 * Suporta: exata, comparadores (>, >=, <, <=, =), ^, ~, x/X/*, hífen e ||.
 * Regra de pré-lançamento (simplificada como no npm): uma versão com
 * pré-lançamento só satisfaz um intervalo se algum comparador do mesmo
 * conjunto tiver um pré-lançamento na MESMA major.minor.patch.
 */
import { parse, compare } from './semver-lite.js';

const fmt = ({ major, minor, patch }) => `${major}.${minor}.${patch}`;

function caretRange(v) {
  const { major, minor, patch } = v;
  if (major > 0) return [`>=${fmt(v)}`, `<${major + 1}.0.0`];
  if (minor > 0) return [`>=${fmt(v)}`, `<0.${minor + 1}.0`];
  return [`>=${fmt(v)}`, `<0.0.${patch + 1}`];
}

function tildeRange(v) {
  return [`>=${fmt(v)}`, `<${v.major}.${v.minor + 1}.0`];
}

/** Expande "1.x", "1", "*" em comparadores. */
function xRange(token) {
  const parts = token.split('.');
  const isX = (p) => p === undefined || ['x', 'X', '*'].includes(p);
  if (isX(parts[0])) return [];
  const major = +parts[0];
  if (isX(parts[1])) return [`>=${major}.0.0`, `<${major + 1}.0.0`];
  const minor = +parts[1];
  if (isX(parts[2])) return [`>=${major}.${minor}.0`, `<${major}.${minor + 1}.0`];
  return null; // versão completa: não é x-range
}

/** Converte um conjunto ("^1.2.3", ">=1 <2", "1.0.0 - 2.0.0") em comparadores. */
function toComparators(set) {
  const hyphen = set.match(/^\s*(\S+)\s+-\s+(\S+)\s*$/);
  if (hyphen) return [`>=${hyphen[1]}`, `<=${hyphen[2]}`];
  return set.trim().split(/\s+/).filter(Boolean).flatMap((token) => {
    if (token.startsWith('^')) return caretRange(parse(token.slice(1)));
    if (token.startsWith('~')) return tildeRange(parse(token.slice(1)));
    const op = token.match(/^(>=|<=|>|<|=)?(.+)$/);
    const x = xRange(op[2]);
    if (x && !op[1]) return x;
    if (x && op[1]) return [`${op[1]}${op[2].replace(/[xX*]/g, '0')}`]; // simplificação
    return [`${op[1] ?? '='}${op[2]}`];
  });
}

function testComparator(version, comparator) {
  const [, op, target] = comparator.match(/^(>=|<=|>|<|=)(.+)$/);
  const c = compare(version, target);
  return { '>': c > 0, '>=': c >= 0, '<': c < 0, '<=': c <= 0, '=': c === 0 }[op];
}

export function satisfies(version, range) {
  const v = parse(version);
  if (!v) return false;
  return range.split('||').some((set) => {
    const comparators = toComparators(set);
    if (!comparators.every((c) => testComparator(version, c))) return false;
    if (v.prerelease.length === 0) return true;
    return comparators.some((c) => {
      const t = parse(c.replace(/^(>=|<=|>|<|=)/, ''));
      return t?.prerelease.length && t.major === v.major && t.minor === v.minor && t.patch === v.patch;
    });
  });
}

const cases = [
  ['5.1.0', '^5.0.0'], ['6.0.0', '^5.0.0'], ['0.2.9', '^0.2.3'], ['0.3.0', '^0.2.3'],
  ['1.2.9', '~1.2.3'], ['1.3.0', '~1.2.3'], ['1.9.9', '1.x'], ['2.0.0', '1.x'],
  ['1.4.0', '>=1.2.0 <1.5.0'], ['2.3.4', '1.2.3 - 2.3.4'], ['2.1.0', '^1.0.0 || ^2.0.0'],
  ['2.0.0-beta.1', '^1.0.0 || ^2.0.0'], ['2.0.0-beta.2', '>=2.0.0-beta.1'], ['7.0.0', '*'],
];
for (const [version, range] of cases) {
  console.log(`${satisfies(version, range) ? '✔' : '✖'} ${version.padEnd(13)} ∈ ${range}`);
}
