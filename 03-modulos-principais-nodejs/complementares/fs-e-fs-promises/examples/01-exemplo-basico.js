/**
 * Exemplo 01 (básico) — Ler, escrever, anexar e inspecionar arquivos.
 * Tudo acontece em um diretório temporário, removido no final.
 */
import { mkdtemp, writeFile, readFile, appendFile, stat, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const dir = await mkdtemp(path.join(tmpdir(), 'fs-basico-'));
try {
  // Texto
  const notes = path.join(dir, 'notas.txt');
  await writeFile(notes, 'linha 1\n', 'utf8');
  await appendFile(notes, 'linha 2\n');
  console.log('texto      :', JSON.stringify(await readFile(notes, 'utf8')));

  // Sem encoding, readFile devolve um Buffer (bytes).
  const raw = await readFile(notes);
  console.log('buffer     :', raw.length, 'bytes →', raw.subarray(0, 7));

  // JSON (criando subdiretórios automaticamente)
  const configFile = path.join(dir, 'config', 'app.json');
  await mkdir(path.dirname(configFile), { recursive: true });
  await writeFile(configFile, JSON.stringify({ port: 3000, features: ['a', 'b'] }, null, 2));
  const config = JSON.parse(await readFile(configFile, 'utf8'));
  console.log('json       :', config);

  // Metadados
  const info = await stat(configFile);
  console.log('stat       :', { size: info.size, isFile: info.isFile(), isDirectory: info.isDirectory(), modified: info.mtime.toISOString() });

  // Erro tratado pelo código
  try {
    await readFile(path.join(dir, 'nao-existe.txt'), 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    console.log('ENOENT     : arquivo ausente tratado → usando valor padrão');
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
