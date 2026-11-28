/**
 * Exemplo 02 (intermediário) — Checklist automatizado de pré-publicação.
 */
import { readFile, readdir } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';

const run = promisify(execFile);
const libDir = path.join(import.meta.dirname, 'my-lib');
const pkg = JSON.parse(await readFile(path.join(libDir, 'package.json'), 'utf8'));
const files = await readdir(libDir, { recursive: true });

const SECRET_PATTERNS = [/_authToken\s*=/, /-----BEGIN (RSA |EC )?PRIVATE KEY-----/, /\bnpm_[A-Za-z0-9]{36}\b/, /AKIA[0-9A-Z]{16}/];

const checks = [
  ['name e version definidos', () => Boolean(pkg.name && pkg.version)],
  ['não é privado', () => pkg.private !== true],
  ['license definida', () => Boolean(pkg.license)],
  ['exports definido', () => Boolean(pkg.exports)],
  ['files (whitelist) definido', () => Array.isArray(pkg.files) && pkg.files.length > 0],
  ['engines.node definido', () => Boolean(pkg.engines?.node)],
  ['README presente', () => files.some((f) => /^readme/i.test(f))],
  ['prepublishOnly executa testes', () => /test/.test(pkg.scripts?.prepublishOnly ?? '')],
  ['escopo com access public', () => !pkg.name.startsWith('@') || pkg.publishConfig?.access === 'public'],
  [
    'nenhum segredo nos arquivos publicáveis',
    async () => {
      for (const dir of pkg.files) {
        for (const f of await readdir(path.join(libDir, dir), { recursive: true })) {
          const content = await readFile(path.join(libDir, dir, f), 'utf8').catch(() => '');
          if (SECRET_PATTERNS.some((re) => re.test(content))) return false;
        }
      }
      return true;
    },
  ],
  [
    'testes passam (node --test)',
    async () => {
      try {
        await run(process.execPath, ['--test'], { cwd: libDir });
        return true;
      } catch {
        return false;
      }
    },
  ],
];

let failures = 0;
for (const [label, check] of checks) {
  const ok = await check();
  if (!ok) failures++;
  console.log(`${ok ? '✔' : '✖'} ${label}`);
}
console.log(failures ? `\n${failures} problema(s): corrija antes de publicar.` : '\nPronto para `npm publish --dry-run`.');
