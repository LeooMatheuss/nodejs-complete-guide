/**
 * Exemplo 03 (avançado) — Como o Node resolve "exports" condicionais.
 *
 * 1. Uma implementação didática (simplificada) do algoritmo de resolução.
 * 2. A prova real: carregamos o sample-package via import e via require,
 *    usando um diretório node_modules temporário com um link simbólico.
 */
import { readFile, mkdtemp, mkdir, symlink, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import path from 'node:path';

const pkgDir = path.join(import.meta.dirname, 'sample-package');
const pkg = JSON.parse(await readFile(path.join(pkgDir, 'package.json'), 'utf8'));

/** Versão simplificada: subpath exato + condições em ordem de prioridade. */
function resolveExport(exportsField, subpath, conditions) {
  const target = typeof exportsField === 'string' && subpath === '.' ? exportsField : exportsField[subpath];
  if (target === undefined) {
    throw Object.assign(new Error(`subpath "${subpath}" não exportado`), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
  }
  if (typeof target === 'string') return target;
  // A ordem das chaves NO OBJETO define a prioridade; "default" é o curinga.
  for (const [condition, value] of Object.entries(target)) {
    if (condition === 'default' || conditions.includes(condition)) return value;
  }
  throw new Error(`nenhuma condição atendida para "${subpath}"`);
}

console.log('1) resolução didática:');
console.log("   import  '.'           →", resolveExport(pkg.exports, '.', ['import', 'node']));
console.log("   require '.'           →", resolveExport(pkg.exports, '.', ['require', 'node']));
console.log("   import  './package.json' →", resolveExport(pkg.exports, './package.json', ['import']));
try {
  resolveExport(pkg.exports, './src/index.js', ['import']);
} catch (error) {
  console.log("   import  './src/index.js' →", error.code, '(arquivo interno, encapsulado)');
}

// 2) Prova real com o resolvedor do Node.
const sandbox = await mkdtemp(path.join(tmpdir(), 'exports-'));
try {
  const scope = path.join(sandbox, 'node_modules', '@guia');
  await mkdir(scope, { recursive: true });
  await symlink(pkgDir, path.join(scope, 'slugify-pt'), 'dir');
  const entry = path.join(sandbox, 'entry.mjs');
  await writeFile(entry, "export { slugify } from '@guia/slugify-pt';\n");

  const viaImport = await import(pathToFileURL(entry).href);
  const require = createRequire(path.join(sandbox, 'entry.cjs'));
  const viaRequire = require('@guia/slugify-pt');
  const resolvedRequire = require.resolve('@guia/slugify-pt');

  console.log('\n2) resolvedor real do Node:');
  console.log('   import  →', viaImport.slugify('Olá, Mundo Node.js!'));
  console.log('   require →', viaRequire.slugify('Pão de Açúcar'), `(arquivo: ${path.basename(resolvedRequire)})`);
  try {
    require('@guia/slugify-pt/src/index.js');
  } catch (error) {
    console.log('   subpath interno →', error.code);
  }
} finally {
  await rm(sandbox, { recursive: true, force: true });
}
