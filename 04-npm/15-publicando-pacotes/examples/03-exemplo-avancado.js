/**
 * Exemplo 03 (avançado) — Dentro de um tarball npm.
 *
 * 1. `npm pack --pack-destination <tmp>` gera o .tgz real (local).
 * 2. gunzip com zlib e leitura dos cabeçalhos TAR em Node puro.
 * 3. Verificação do integrity (sha512) como o npm faz.
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';

const run = promisify(execFile);
const libDir = path.join(import.meta.dirname, 'my-lib');
const out = await mkdtemp(path.join(tmpdir(), 'pack-'));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function readTar(tar) {
  const entries = [];
  for (let offset = 0; offset + 512 <= tar.length; ) {
    const header = tar.subarray(offset, offset + 512);
    const name = header.toString('utf8', 0, 100).replace(/\0.*$/s, '');
    if (!name) break;
    const size = parseInt(header.toString('utf8', 124, 136).trim(), 8);
    const content = tar.subarray(offset + 512, offset + 512 + size);
    entries.push({ name, size, content });
    offset += 512 + Math.ceil(size / 512) * 512;
  }
  return entries;
}

try {
  const { stdout } = await run(npm, ['pack', '--json', '--ignore-scripts', '--pack-destination', out], {
    cwd: libDir,
    shell: process.platform === 'win32',
  });
  const [info] = JSON.parse(stdout);
  const tgz = await readFile(path.join(out, info.filename));

  console.log(`tarball: ${info.filename} (${tgz.length} bytes, gzip)`);
  const entries = readTar(gunzipSync(tgz));
  for (const e of entries) console.log(`  ${e.name.padEnd(30)} ${String(e.size).padStart(5)} B`);

  const manifest = JSON.parse(entries.find((e) => e.name === 'package/package.json').content.toString('utf8'));
  console.log('\npackage.json empacotado:', `${manifest.name}@${manifest.version}`);

  // O "integrity" do lockfile é sha512 do .tgz em base64 (Subresource Integrity).
  const integrity = `sha512-${createHash('sha512').update(tgz).digest('base64')}`;
  console.log('integrity calculado    :', `${integrity.slice(0, 40)}…`);
  console.log('confere com o npm?     :', integrity === info.integrity);
} catch (error) {
  console.log('não foi possível executar o npm:', error.code ?? error.message);
} finally {
  await rm(out, { recursive: true, force: true });
}
