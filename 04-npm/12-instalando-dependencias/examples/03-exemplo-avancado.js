/**
 * Exemplo 03 (avançado) — Dependências fantasmas e não usadas.
 *
 * Analisa os imports de um "projeto" e compara com o package.json:
 *   - phantom: importado mas não declarado (funciona por acaso via hoisting);
 *   - unused : declarado mas nunca importado.
 * O projeto analisado é montado em memória para o exemplo ser autocontido.
 */
import { builtinModules } from 'node:module';

const project = {
  packageJson: {
    dependencies: { express: '^5.1.0', lodash: '^4.17.21', pg: '^8.12.0' },
    devDependencies: { eslint: '^9.0.0' },
  },
  files: {
    'src/server.js': "import express from 'express';\nimport { readFile } from 'node:fs/promises';\nimport debug from 'debug';",
    'src/db.js': "const { Pool } = require('pg');\nconst path = require('path');",
    'src/routes/users.js': "import { Router } from 'express';\nimport cookie from 'cookie/index.js';\nconst lazy = await import('@scope/pkg/sub');",
    'eslint.config.js': "import js from '@eslint/js';",
  },
};

/** Extrai especificadores de import/require/import() — análise léxica simples. */
function extractSpecifiers(source) {
  const patterns = [
    /\bimport\s+(?:[\w*{}\s,]+\s+from\s+)?['"]([^'"]+)['"]/g,
    /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g,
    /\brequire\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  return patterns.flatMap((re) => [...source.matchAll(re)].map((m) => m[1]));
}

/** 'lodash/fp' → 'lodash'; '@scope/pkg/sub' → '@scope/pkg'; relativos/nativos → null. */
function packageName(specifier) {
  if (specifier.startsWith('.') || specifier.startsWith('/') || specifier.startsWith('node:')) return null;
  if (builtinModules.includes(specifier.split('/')[0])) return null;
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

const declared = new Set([...Object.keys(project.packageJson.dependencies), ...Object.keys(project.packageJson.devDependencies)]);
const used = new Map(); // pacote → arquivos
for (const [file, source] of Object.entries(project.files)) {
  for (const spec of extractSpecifiers(source)) {
    const name = packageName(spec);
    if (name) used.set(name, [...(used.get(name) ?? []), file]);
  }
}

const phantom = [...used.keys()].filter((name) => !declared.has(name));
// eslint é usado via CLI (não importado); ferramentas assim aparecem como "não usadas" — revise manualmente.
const unused = [...declared].filter((name) => !used.has(name));

console.log('pacotes importados :', [...used.keys()].join(', '));
console.log('\n✖ não declarados (phantom):');
for (const name of phantom) console.log(`   ${name.padEnd(12)} em ${used.get(name).join(', ')}`);
console.log('\n⚠ declarados e não importados (revisar):');
for (const name of unused) console.log(`   ${name}`);
console.log('\nObservação: ferramentas como "depcheck"/"knip" fazem essa análise com um parser real (AST).');
