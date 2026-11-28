/**
 * Exemplo 02 (intermediário) — Validador de package.json.
 *
 * Valida o pacote de exemplo e um package.json propositalmente problemático.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[\w.-]+)?(?:\+[\w.-]+)?$/;

export function validatePackageJson(pkg) {
  const errors = [];
  const warnings = [];

  if (typeof pkg.name !== 'string' || !NAME.test(pkg.name) || pkg.name.length > 214) errors.push(`name inválido: ${JSON.stringify(pkg.name)}`);
  if (!SEMVER.test(pkg.version ?? '')) errors.push(`version não é SemVer: ${JSON.stringify(pkg.version)}`);
  if (pkg.type && !['module', 'commonjs'].includes(pkg.type)) errors.push(`type inválido: ${pkg.type}`);
  if (!pkg.type) warnings.push('declare "type" explicitamente');
  if (!pkg.engines?.node) warnings.push('sem "engines.node"');
  if (!pkg.license) warnings.push('sem "license"');

  if (!pkg.private) {
    if (!pkg.files) warnings.push('pacote publicável sem "files": todo o diretório será publicado');
    if (!pkg.exports && !pkg.main) errors.push('pacote publicável sem "exports"/"main"');
    if (!pkg.repository) warnings.push('sem "repository"');
  }

  for (const field of ['dependencies', 'devDependencies']) {
    for (const [dep, range] of Object.entries(pkg[field] ?? {})) {
      if (range === '*' || range === 'latest') warnings.push(`${field}.${dep} = "${range}" (builds não reprodutíveis)`);
    }
  }
  const both = Object.keys(pkg.dependencies ?? {}).filter((d) => d in (pkg.devDependencies ?? {}));
  if (both.length) errors.push(`em dependencies E devDependencies: ${both.join(', ')}`);

  return { valid: errors.length === 0, errors, warnings };
}

const sample = JSON.parse(await readFile(path.join(import.meta.dirname, 'sample-package', 'package.json'), 'utf8'));
const broken = {
  name: 'Meu Pacote',
  version: '1.0',
  dependencies: { express: '*', lodash: '^4.17.21' },
  devDependencies: { lodash: '^4.17.21' },
};

for (const [label, pkg] of [['sample-package', sample], ['pacote com problemas', broken]]) {
  const { valid, errors, warnings } = validatePackageJson(pkg);
  console.log(`\n${valid ? '✔' : '✖'} ${label}`);
  for (const e of errors) console.log('   erro :', e);
  for (const w of warnings) console.log('   aviso:', w);
}
