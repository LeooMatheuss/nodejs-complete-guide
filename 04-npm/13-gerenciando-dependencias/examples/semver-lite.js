// Implementação DIDÁTICA de SemVer, compartilhada pelos exemplos desta aula.
// Em projetos reais, use o pacote oficial `semver` (o mesmo que o npm usa).

const SEMVER = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;

export function parse(version) {
  const m = SEMVER.exec(String(version).trim());
  if (!m) return null;
  return { major: +m[1], minor: +m[2], patch: +m[3], prerelease: m[4] ? m[4].split('.') : [] };
}

function comparePrerelease(a, b) {
  if (!a.length && !b.length) return 0;
  if (!a.length) return 1; // 1.0.0 > 1.0.0-beta
  if (!b.length) return -1;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] === undefined) return -1;
    if (b[i] === undefined) return 1;
    const na = /^\d+$/.test(a[i]);
    const nb = /^\d+$/.test(b[i]);
    if (na && nb && +a[i] !== +b[i]) return +a[i] > +b[i] ? 1 : -1;
    if (na !== nb) return na ? -1 : 1; // numéricos < alfanuméricos
    if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
  }
  return 0;
}

/** -1, 0 ou 1. Lança TypeError para versões inválidas. */
export function compare(a, b) {
  const pa = typeof a === 'string' ? parse(a) : a;
  const pb = typeof b === 'string' ? parse(b) : b;
  if (!pa || !pb) throw new TypeError(`versão inválida: ${!pa ? a : b}`);
  for (const k of ['major', 'minor', 'patch']) if (pa[k] !== pb[k]) return pa[k] > pb[k] ? 1 : -1;
  return comparePrerelease(pa.prerelease, pb.prerelease);
}

/** Tipo de atualização entre duas versões: 'major' | 'minor' | 'patch' | 'prerelease' | 'none'. */
export function diff(from, to) {
  const a = parse(from);
  const b = parse(to);
  if (compare(a, b) === 0) return 'none';
  if (a.major !== b.major) return 'major';
  if (a.minor !== b.minor) return 'minor';
  if (a.patch !== b.patch) return 'patch';
  return 'prerelease';
}
