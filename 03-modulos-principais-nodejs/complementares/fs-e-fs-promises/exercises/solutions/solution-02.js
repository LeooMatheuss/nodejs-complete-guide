/**
 * Solução 02 — Maiores arquivos de um diretório
 *
 * Recursão manual (em vez de readdir recursive) para poder PULAR diretórios
 * ignorados sem percorrê-los. Dirent.isFile/isDirectory não seguem symlinks.
 */
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, rm, readdir, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function findLargestFiles(dir, n, { ignore = ['node_modules', '.git'] } = {}) {
  const skip = new Set(ignore);
  const files = [];

  async function walk(current) {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!skip.has(entry.name)) await walk(full);
      } else if (entry.isFile()) {
        const { size } = await stat(full);
        files.push({ path: path.relative(dir, full).split(path.sep).join('/'), size });
      }
    }
  }
  await walk(dir);
  return files.sort((a, b) => b.size - a.size || a.path.localeCompare(b.path)).slice(0, n);
}

const root = await mkdtemp(path.join(tmpdir(), 'ex-largest-'));
try {
  await mkdir(path.join(root, 'src', 'deep'), { recursive: true });
  await mkdir(path.join(root, 'node_modules', 'pkg'), { recursive: true });
  await writeFile(path.join(root, 'a.txt'), 'x'.repeat(10));
  await writeFile(path.join(root, 'src', 'b.js'), 'x'.repeat(300));
  await writeFile(path.join(root, 'src', 'deep', 'c.bin'), 'x'.repeat(200));
  await writeFile(path.join(root, 'src', 'deep', 'd.bin'), 'x'.repeat(200));
  await writeFile(path.join(root, 'node_modules', 'pkg', 'huge.js'), 'x'.repeat(10_000));
  assert.deepEqual(await findLargestFiles(root, 3), [
    { path: 'src/b.js', size: 300 },
    { path: 'src/deep/c.bin', size: 200 },
    { path: 'src/deep/d.bin', size: 200 },
  ]);
  assert.equal((await findLargestFiles(root, 10)).length, 4);
  console.log('✔ solução 02');
} finally {
  await rm(root, { recursive: true, force: true });
}
