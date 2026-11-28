/**
 * Solução 02 — "npm explain" simplificado
 *
 * Cada nó do grafo é uma LOCALIZAÇÃO no lock (ex.: node_modules/a/node_modules/b),
 * pois o mesmo nome pode existir em versões diferentes em pastas diferentes.
 * Resolvemos dependências subindo pelas pastas, como o Node faz.
 */
import assert from 'node:assert/strict';

const nameOf = (location) => location.split('node_modules/').at(-1);

function resolveLocation(packages, fromLocation, dep) {
  // Candidatos: <from>/node_modules/dep, depois sobe removendo um nível por vez.
  let base = fromLocation;
  for (;;) {
    const candidate = base ? `${base}/node_modules/${dep}` : `node_modules/${dep}`;
    if (packages[candidate]) return candidate;
    if (!base) return null;
    const idx = base.lastIndexOf('/node_modules/');
    base = idx === -1 ? '' : base.slice(0, idx);
  }
}

export function whyInstalled(lock, name) {
  const { packages } = lock;
  const root = packages[''];
  const chains = [];

  function visit(location, chain, seen) {
    const meta = packages[location];
    const deps = location === '' ? { ...meta.dependencies, ...meta.devDependencies } : meta.dependencies ?? {};
    for (const dep of Object.keys(deps)) {
      const target = resolveLocation(packages, location, dep);
      if (!target || seen.has(target)) continue; // não instalado ou ciclo
      const next = [...chain, nameOf(target)];
      if (nameOf(target) === name) chains.push(next.join(' > '));
      visit(target, next, new Set([...seen, target]));
    }
  }

  visit('', [root.name], new Set(['']));
  return chains.sort();
}

const lock = {
  lockfileVersion: 3,
  packages: {
    '': { name: 'app', dependencies: { express: '^5', axios: '^1' }, devDependencies: { jest: '^29' } },
    'node_modules/express': { version: '5.1.0', dependencies: { debug: '^4', 'body-parser': '^2' } },
    'node_modules/body-parser': { version: '2.2.0', dependencies: { debug: '^4' } },
    'node_modules/debug': { version: '4.4.0', dependencies: { ms: '^2' } },
    'node_modules/ms': { version: '2.1.3' },
    'node_modules/axios': { version: '1.7.0', dependencies: { 'follow-redirects': '^1' } },
    'node_modules/follow-redirects': { version: '1.15.0', dependencies: { debug: '^3' } },
    'node_modules/follow-redirects/node_modules/debug': { version: '3.2.7', dependencies: { ms: '^2', 'follow-redirects': '^1' } },
    'node_modules/jest': { version: '29.7.0', dev: true },
  },
};
assert.deepEqual(whyInstalled(lock, 'debug'), [
  'app > axios > follow-redirects > debug',
  'app > express > body-parser > debug',
  'app > express > debug',
]);
assert.deepEqual(whyInstalled(lock, 'jest'), ['app > jest']);
assert.equal(whyInstalled(lock, 'ms').length, 3); // via express>debug, express>body-parser>debug e follow-redirects>debug@3
assert.deepEqual(whyInstalled(lock, 'inexistente'), []);
console.log('✔ solução 02');
