/**
 * Exercício 01 — Leituras tolerantes                 Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente:
 *   - readJsonOrDefault(file, defaultValue): devolve o JSON do arquivo ou
 *     `defaultValue` se o arquivo não existir. JSON inválido → lançar erro
 *     com code 'EBADJSON' e `cause` = erro original.
 *   - ensureDir(dir): cria o diretório (e pais) se não existir e devolve o
 *     caminho absoluto. Se existir um ARQUIVO com esse nome, lançar erro.
 *
 * Objetivo: Tratar erros de sistema por código, sem condições de corrida.
 *
 * Requisitos:
 *   - Não usar access/exists antes de ler (evitar TOCTOU).
 *   - Outros erros (ex.: EACCES) devem ser relançados.
 *
 * Restrições:
 *   - Use node:fs/promises.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: tratamento por error.code, uso de cause.
 */
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function readJsonOrDefault(file, defaultValue) {
  // TODO
  throw new Error('Não implementado');
}

export async function ensureDir(dir) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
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
  assert.equal(await ensureDir(created), created); // idempotente
  await assert.rejects(ensureDir(path.join(dir, 'file')));
  console.log('✔ exercício 01 concluído');
} finally {
  await rm(dir, { recursive: true, force: true });
}
