/**
 * Solução — Integrador de NPM
 */
import assert from 'node:assert/strict';

const VERSION = /^(\d+)\.(\d+)\.(\d+)$/;
const parse = (v) => (VERSION.test(v) ? v.split('.').map(Number) : null);
const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** true/false, ou null se o intervalo não é suportado. */
function satisfies(version, range) {
  const v = parse(version);
  const m = /^([~^]?)(\d+\.\d+\.\d+)$/.exec(range);
  if (!v || !m) return null;
  const low = parse(m[2]);
  let high;
  if (m[1] === '') return cmp(v, low) === 0;
  if (m[1] === '~') high = [low[0], low[1] + 1, 0];
  else if (low[0] > 0) high = [low[0] + 1, 0, 0];
  else if (low[1] > 0) high = [0, low[1] + 1, 0];
  else high = [0, 0, low[2] + 1];
  return cmp(v, low) >= 0 && cmp(v, high) < 0;
}

const LEVEL_ORDER = { error: 0, warning: 1 };

export function auditProject({ pkg, lock, nvmrc }) {
  const problems = [];
  const add = (level, code, message) => problems.push({ level, code, message });
  const deps = pkg.dependencies ?? {};
  const devDeps = pkg.devDependencies ?? {};

  for (const name of Object.keys(deps)) if (name in devDeps) add('error', 'DUPLICATED', `${name} está em dependencies e devDependencies`);

  for (const [name, range] of [...Object.entries(deps), ...Object.entries(devDeps)]) {
    if (range === '*' || range === 'latest') {
      add('warning', 'UNSAFE_RANGE', `${name}: intervalo "${range}" impede builds reprodutíveis`);
      continue;
    }
    const installed = lock.packages?.[`node_modules/${name}`];
    if (!installed) {
      add('error', 'NOT_INSTALLED', `${name}@${range} declarado, mas ausente no lockfile`);
      continue;
    }
    if (satisfies(installed.version, range) === false) {
      add('error', 'OUT_OF_RANGE', `${name}: instalado ${installed.version}, declarado ${range}`);
    }
  }

  const nvmMajor = Number.parseInt(String(nvmrc ?? '').trim().replace(/^v/, ''), 10);
  const engineMin = /^>=\s*(\d+)/.exec(pkg.engines?.node ?? '');
  if (Number.isInteger(nvmMajor) && engineMin && nvmMajor < Number(engineMin[1])) {
    add('warning', 'ENGINES_MISMATCH', `.nvmrc (${nvmMajor}) não satisfaz engines.node (${pkg.engines.node})`);
  }

  // Deduplica (o mesmo pacote pode aparecer em deps e devDeps) e ordena.
  const unique = [...new Map(problems.map((p) => [`${p.code}|${p.message}`, p])).values()];
  return unique.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level] || a.code.localeCompare(b.code) || a.message.localeCompare(b.message));
}

const pkg = {
  engines: { node: '>=24' },
  dependencies: { express: '^5.1.0', zod: '~3.23.0', pg: '8.12.0', lodash: '*', missing: '^1.0.0', range: '>=1 <2' },
  devDependencies: { lodash: '^4.17.21', eslint: '^9.0.0' },
};
const lock = {
  lockfileVersion: 3,
  packages: {
    '': {},
    'node_modules/express': { version: '5.1.2' },
    'node_modules/zod': { version: '3.24.1' },
    'node_modules/pg': { version: '8.12.0' },
    'node_modules/lodash': { version: '4.17.21' },
    'node_modules/eslint': { version: '8.57.0' },
    'node_modules/range': { version: '1.5.0' },
  },
};
const problems = auditProject({ pkg, lock, nvmrc: '22\n' });
assert.deepEqual(problems.map((p) => `${p.level}:${p.code}`), [
  'error:DUPLICATED',
  'error:NOT_INSTALLED',
  'error:OUT_OF_RANGE',
  'error:OUT_OF_RANGE',
  'warning:ENGINES_MISMATCH',
  'warning:UNSAFE_RANGE',
]);
assert.ok(problems.find((p) => p.code === 'NOT_INSTALLED').message.includes('missing'));
assert.ok(problems.filter((p) => p.code === 'OUT_OF_RANGE').some((p) => p.message.includes('zod')));
assert.ok(problems.filter((p) => p.code === 'OUT_OF_RANGE').some((p) => p.message.includes('eslint')));
assert.deepEqual(auditProject({ pkg: { dependencies: { a: '^1.0.0' } }, lock: { packages: { 'node_modules/a': { version: '1.9.0' } } }, nvmrc: '' }), []);
console.log('✔ solução do integrador de NPM');
