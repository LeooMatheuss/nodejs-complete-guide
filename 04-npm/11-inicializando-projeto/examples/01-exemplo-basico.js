/**
 * Exemplo 01 (básico) — Resumo do package.json deste repositório.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../../..');
const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));

console.log(`${pkg.name}@${pkg.version} — ${pkg.description}`);
console.log('privado?          :', pkg.private === true ? 'sim (não pode ser publicado)' : 'não');
console.log('sistema de módulos:', pkg.type === 'module' ? 'ES Modules' : 'CommonJS');
console.log('Node suportado    :', pkg.engines?.node ?? '(não declarado)');
console.log('licença           :', pkg.license);
console.log('scripts           :');
for (const [name, command] of Object.entries(pkg.scripts ?? {})) console.log(`  npm run ${name.padEnd(24)} → ${command}`);
console.log('dependências      :', pkg.dependencies ?? {});
console.log('devDependencies   :', pkg.devDependencies ?? '(nenhuma)');
