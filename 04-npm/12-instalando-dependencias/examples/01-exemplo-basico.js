/**
 * Exemplo 01 (básico) — Onde o Node encontra um pacote?
 * Pré-requisito: `npm install` na raiz do repositório.
 */
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '../../..');
const rel = (p) => path.relative(root, p) || '.';

// Caminhos que o resolvedor CommonJS percorre a partir deste arquivo.
console.log('Diretórios node_modules consultados (do mais próximo ao mais distante):');
for (const dir of require.resolve.paths('express').slice(0, 6)) console.log('  ', rel(dir));

try {
  const resolvedEsm = fileURLToPath(import.meta.resolve('express'));
  const resolvedCjs = require.resolve('express');
  const pkgJson = JSON.parse(await readFile(require.resolve('express/package.json'), 'utf8'));
  console.log('\nimport.meta.resolve("express") →', rel(resolvedEsm));
  console.log('require.resolve("express")     →', rel(resolvedCjs));
  console.log('versão instalada               →', pkgJson.version);
  console.log('dependências diretas do express →', Object.keys(pkgJson.dependencies ?? {}).length);
} catch (error) {
  console.log('\nexpress não encontrado. Rode `npm install` na raiz do repositório.', error.code);
}

// Módulos nativos nunca vêm de node_modules:
console.log('\nimport.meta.resolve("node:fs") →', import.meta.resolve('node:fs'));
try {
  import.meta.resolve('pacote-que-nao-existe-xyz');
} catch (error) {
  console.log('pacote inexistente             →', error.code);
}
