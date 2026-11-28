/**
 * Integrador — Módulos: manifesto de integridade      Nível 4 (desafio real)
 *
 * Enunciado: Implemente:
 *   - createManifest(dir, { ignore = ['node_modules', '.git'] }) →
 *       { algorithm: 'sha256', files: { 'sub/arquivo.txt': '<hex>', ... } }
 *     (chaves com "/" em qualquer SO, ordenadas alfabeticamente)
 *   - verifyManifest(dir, manifest) →
 *       { ok, added: [], removed: [], changed: [] } (listas ordenadas)
 *
 * Objetivo: Combinar fs (readdir recursivo), path (relative, sep), stream
 *   (pipeline) e crypto (createHash).
 *
 * Requisitos:
 *   - Calcular hashes com streams (não ler o arquivo inteiro com readFile).
 *   - Ignorar diretórios em `ignore` em qualquer nível.
 *   - Não seguir links simbólicos.
 *   - Limitar a 8 arquivos sendo lidos ao mesmo tempo.
 *
 * Restrições:
 *   - Somente módulos nativos.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: correção, portabilidade de caminhos, controle de concorrência.
 */
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function createManifest(dir, { ignore = ['node_modules', '.git'] } = {}) {
  // TODO
  throw new Error('Não implementado');
}

export async function verifyManifest(dir, manifest) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
  console.log('✔ integrador de módulos concluído');
} finally {
  await rm(root, { recursive: true, force: true });
}
