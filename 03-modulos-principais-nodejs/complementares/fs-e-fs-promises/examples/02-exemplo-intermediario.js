/**
 * Exemplo 02 (intermediário) — Listagem recursiva, estatísticas e cópia segura.
 *
 * Entrada: o diretório deste módulo (03-modulos-principais-nodejs) — somente leitura.
 * Saída:   quantidade e tamanho por extensão; demonstração de cópia sem sobrescrever.
 */
import { readdir, stat, copyFile, writeFile, mkdtemp, rm, constants } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../../..'); // 03-modulos-principais-nodejs

// readdir recursivo com Dirent (withFileTypes) evita um stat por entrada para saber o tipo.
const entries = await readdir(root, { recursive: true, withFileTypes: true });
const byExt = new Map();
for (const entry of entries) {
  if (!entry.isFile()) continue;
  const full = path.join(entry.parentPath, entry.name); // parentPath: Node 20.12+/21.4+
  const ext = path.extname(entry.name) || '(sem extensão)';
  const { size } = await stat(full);
  const current = byExt.get(ext) ?? { files: 0, bytes: 0 };
  byExt.set(ext, { files: current.files + 1, bytes: current.bytes + size });
}
console.log(`Arquivos em ${path.basename(root)}:`);
for (const [ext, { files, bytes }] of [...byExt].sort((a, b) => b[1].bytes - a[1].bytes)) {
  console.log(`  ${ext.padEnd(16)} ${String(files).padStart(4)} arquivo(s)  ${(bytes / 1024).toFixed(1).padStart(7)} KiB`);
}

// Cópia que NÃO sobrescreve o destino.
const dir = await mkdtemp(path.join(tmpdir(), 'fs-copia-'));
try {
  const src = path.join(dir, 'origem.txt');
  const dest = path.join(dir, 'destino.txt');
  await writeFile(src, 'conteúdo novo');
  await writeFile(dest, 'conteúdo importante que não pode ser perdido');

  await copyFile(src, dest, constants.COPYFILE_EXCL).catch((e) => console.log('\ncopyFile EXCL →', e.code, '(destino preservado)'));
  await writeFile(dest, 'x', { flag: 'wx' }).catch((e) => console.log("writeFile 'wx' →", e.code, '(destino preservado)'));
} finally {
  await rm(dir, { recursive: true, force: true });
}
