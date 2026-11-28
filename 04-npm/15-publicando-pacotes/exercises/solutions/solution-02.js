/**
 * Solução 02 — Regras do campo "files"
 */
import assert from 'node:assert/strict';

const normalize = (p) => p.replace(/^\.\//, '').replace(/\/+$/, '');

function isExcluded(file) {
  const base = file.split('/').at(-1);
  return (
    file.startsWith('node_modules/') ||
    file.includes('/node_modules/') ||
    file.startsWith('.git/') ||
    base === '.npmrc' ||
    base === 'package-lock.json' ||
    base === '.env' ||
    base.startsWith('.env.')
  );
}

function alwaysIncluded(file, pkg) {
  if (file === 'package.json') return true;
  if (!file.includes('/') && /^(readme|license|licence)(\..*)?$/i.test(file)) return true;
  const bins = typeof pkg.bin === 'string' ? [pkg.bin] : Object.values(pkg.bin ?? {});
  return [pkg.main, ...bins].filter(Boolean).map(normalize).includes(file);
}

export function selectPublishedFiles(allFiles, pkg) {
  const patterns = pkg.files?.map(normalize);
  return allFiles
    .filter((file) => !isExcluded(file))
    .filter((file) => {
      if (alwaysIncluded(file, pkg)) return true;
      if (!patterns) return true;
      return patterns.some((p) => file === p || file.startsWith(`${p}/`));
    })
    .sort();
}

const all = [
  'package.json', 'package-lock.json', 'README.md', 'LICENSE', 'CHANGELOG.md', '.npmrc', '.env', '.env.local',
  'src/index.js', 'src/utils/date.js', 'srcs/other.js', 'bin/cli.js', 'test/index.test.js', 'node_modules/x/index.js',
  '.git/config', 'docs/guide.md',
];
assert.deepEqual(selectPublishedFiles(all, { files: ['src'], bin: { tool: './bin/cli.js' } }), [
  'LICENSE', 'README.md', 'bin/cli.js', 'package.json', 'src/index.js', 'src/utils/date.js',
]);
assert.deepEqual(selectPublishedFiles(all, {}), [
  'CHANGELOG.md', 'LICENSE', 'README.md', 'bin/cli.js', 'docs/guide.md', 'package.json',
  'src/index.js', 'src/utils/date.js', 'srcs/other.js', 'test/index.test.js',
]);
assert.deepEqual(selectPublishedFiles(all, { files: ['docs/guide.md'], main: 'src/index.js' }), [
  'LICENSE', 'README.md', 'docs/guide.md', 'package.json', 'src/index.js',
]);
console.log('✔ solução 02');
