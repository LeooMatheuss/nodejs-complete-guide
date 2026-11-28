/**
 * Exercício 02 — Maiores arquivos de um diretório   Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `findLargestFiles(dir, n, { ignore = ['node_modules', '.git'] })`
 *   que percorre `dir` recursivamente e devolve os `n` maiores arquivos como
 *   [{ path (relativo a dir, com "/"), size }], do maior para o menor.
 *
 * Objetivo: Combinar readdir, stat, path e controle de recursão.
 *
 * Requisitos:
 *   - Ignorar diretórios cujo nome esteja em `ignore` (sem entrar neles).
 *   - Não seguir links simbólicos (use lstat ou Dirent).
 *   - Empate de tamanho: ordenar por path.
 *
 * Restrições:
 *   - Não use child_process (du, find).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: correção, eficiência razoável, não entra em ignorados.
 */
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function findLargestFiles(dir, n, { ignore = ['node_modules', '.git'] } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
  console.log('✔ exercício 02 concluído');
} finally {
  await rm(root, { recursive: true, force: true });
}
