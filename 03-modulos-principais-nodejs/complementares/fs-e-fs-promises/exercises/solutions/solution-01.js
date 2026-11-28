/**
 * Solução 01 — Leituras tolerantes
 */
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm, stat, readFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function readJsonOrDefault(file, defaultValue) {
  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return defaultValue;
    throw error;
  }
  try {
    return JSON.parse(text);
  } catch (cause) {
    throw Object.assign(new Error(`JSON inválido em ${file}`, { cause }), { code: 'EBADJSON' });
  }
}

export async function ensureDir(dir) {
  const absolute = path.resolve(dir);
  // mkdir recursive não falha se o diretório existir, mas falha (EEXIST/ENOTDIR)
  // se houver um arquivo no caminho — exatamente o comportamento desejado.
  await mkdir(absolute, { recursive: true });
  return absolute;
}

const dir = await mkdtemp(path.join(tmpdir(), 'ex-fs-'));
try {
  await writeFile(path.join(dir, 'ok.json'), '{"a":1}');
  await writeFile(path.join(dir, 'bad.json'), '{a:1');
  await writeFile(path.join(dir, 'file'), 'x');
  assert.deepEqual(await readJsonOrDefault(path.join(dir, 'ok.json'), {}), { a: 1 });
  assert.deepEqual(await readJsonOrDefault(path.join(dir, 'missing.json'), { default: true }), { default: true });
  await assert.rejects(readJsonOrDefault(path.join(dir, 'bad.json'), {}), (e) => e.code === 'EBADJSON' && e.cause instanceof SyntaxError);
  const created = await ensureDir(path.join(dir, 'a', 'b', 'c'));
  assert.ok(path.isAbsolute(created) && (await stat(created)).isDirectory());
  assert.equal(await ensureDir(created), created);
  await assert.rejects(ensureDir(path.join(dir, 'file')));
  console.log('✔ solução 01');
} finally {
  await rm(dir, { recursive: true, force: true });
}
