/**
 * Exemplo 02 (intermediário) — Lendo o package-lock.json.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../../..');
let lock;
try {
  lock = JSON.parse(await readFile(path.join(root, 'package-lock.json'), 'utf8'));
} catch {
  console.log('package-lock.json não encontrado. Rode `npm install` na raiz.');
  process.exit(0);
}

const project = lock.packages[''];
const direct = new Set([...Object.keys(project.dependencies ?? {}), ...Object.keys(project.devDependencies ?? {})]);
let prod = 0;
let dev = 0;
const licenses = new Map();
const duplicates = new Map();
let withoutIntegrity = 0;

for (const [location, meta] of Object.entries(lock.packages)) {
  if (location === '') continue;
  const name = location.split('node_modules/').at(-1);
  if (meta.dev) dev++;
  else prod++;
  licenses.set(meta.license ?? 'desconhecida', (licenses.get(meta.license ?? 'desconhecida') ?? 0) + 1);
  if (!meta.integrity && !meta.link) withoutIntegrity++;
  duplicates.set(name, new Set([...(duplicates.get(name) ?? []), meta.version]));
}

console.log(`lockfileVersion       : ${lock.lockfileVersion}`);
console.log(`pacotes instalados    : ${prod + dev} (${prod} produção, ${dev} só desenvolvimento)`);
console.log(`dependências diretas  : ${direct.size} → ${[...direct].join(', ')}`);
console.log(`transitivas           : ${prod + dev - direct.size}`);
console.log(`sem hash de integridade: ${withoutIntegrity}`);
console.log('licenças              :', Object.fromEntries([...licenses].sort((a, b) => b[1] - a[1])));
const multi = [...duplicates].filter(([, versions]) => versions.size > 1);
console.log('versões duplicadas    :', multi.length ? multi.map(([n, v]) => `${n}@${[...v].join('|')}`).join(', ') : 'nenhuma');

const sample = Object.entries(lock.packages).find(([loc]) => loc === 'node_modules/express');
if (sample) {
  const [, meta] = sample;
  console.log('\nentrada do express no lock:');
  console.log({ version: meta.version, resolved: meta.resolved, integrity: `${meta.integrity?.slice(0, 20)}…`, license: meta.license });
}
