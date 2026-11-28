/**
 * Solução — Integrador de módulos
 *
 * - Percorremos manualmente (readdir withFileTypes) para pular diretórios
 *   ignorados e não seguir symlinks (Dirent.isFile/isDirectory usam lstat).
 * - Os hashes são calculados com pipeline(createReadStream, createHash),
 *   com no máximo 8 em paralelo (pool de trabalhadores).
 */
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, unlink, readdir } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const MAX_PARALLEL = 8;

async function listFiles(dir, ignore) {
  const skip = new Set(ignore);
  const files = [];
  async function walk(current) {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!skip.has(entry.name)) await walk(full);
      } else if (entry.isFile()) {
        files.push(full);
      }
    }
  }
  await walk(dir);
  return files;
}

async function hashFile(file) {
  const hash = createHash('sha256');
  await pipeline(createReadStream(file), hash);
  return hash.digest('hex');
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return results;
}

const toPosix = (p) => p.split(path.sep).join('/');

export async function createManifest(dir, { ignore = ['node_modules', '.git'] } = {}) {
  const files = await listFiles(dir, ignore);
  const hashes = await mapLimit(files, MAX_PARALLEL, hashFile);
  const entries = files.map((file, i) => [toPosix(path.relative(dir, file)), hashes[i]]);
  entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return { algorithm: 'sha256', files: Object.fromEntries(entries) };
}

export async function verifyManifest(dir, manifest) {
  const current = (await createManifest(dir)).files;
  const expected = manifest.files;
  const added = Object.keys(current).filter((f) => !(f in expected)).sort();
  const removed = Object.keys(expected).filter((f) => !(f in current)).sort();
  const changed = Object.keys(expected).filter((f) => f in current && current[f] !== expected[f]).sort();
  return { ok: !added.length && !removed.length && !changed.length, added, removed, changed };
}

const root = await mkdtemp(path.join(tmpdir(), 'manifest-'));
try {
  await mkdir(path.join(root, 'src', 'lib'), { recursive: true });
  await mkdir(path.join(root, 'node_modules', 'x'), { recursive: true });
  await writeFile(path.join(root, 'README.md'), '# docs');
  await writeFile(path.join(root, 'src', 'index.js'), 'export {}');
  await writeFile(path.join(root, 'src', 'lib', 'util.js'), 'export const x = 1;');
  await writeFile(path.join(root, 'node_modules', 'x', 'big.js'), 'ignorado');
  for (let i = 0; i < 20; i++) await writeFile(path.join(root, 'src', `f${String(i).padStart(2, '0')}.txt`), `arquivo ${i}`);

  const manifest = await createManifest(root);
  assert.equal(manifest.algorithm, 'sha256');
  assert.equal(Object.keys(manifest.files).length, 23);
  assert.ok('src/lib/util.js' in manifest.files);
  assert.ok(!Object.keys(manifest.files).some((f) => f.startsWith('node_modules')));
  assert.equal(manifest.files['README.md'], '21ac256db1f4deb228ce18882307d7ee1be55fe80a86ffdf6404c7730b2e1b0d'); // sha256('# docs')
  assert.deepEqual(Object.keys(manifest.files), [...Object.keys(manifest.files)].sort());
  assert.deepEqual(await verifyManifest(root, manifest), { ok: true, added: [], removed: [], changed: [] });

  await writeFile(path.join(root, 'src', 'index.js'), 'export const changed = true;');
  await unlink(path.join(root, 'README.md'));
  await writeFile(path.join(root, 'src', 'novo.js'), '//');
  assert.deepEqual(await verifyManifest(root, manifest), { ok: false, added: ['src/novo.js'], removed: ['README.md'], changed: ['src/index.js'] });
  console.log('✔ solução do integrador de módulos');
} finally {
  await rm(root, { recursive: true, force: true });
}
