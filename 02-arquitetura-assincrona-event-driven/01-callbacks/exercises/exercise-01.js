/**
 * Exercício 01 — Leitura de JSON error-first     Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `readJson(filePath, callback)` que lê um arquivo,
 *   faz o parse do JSON e entrega o objeto via callback error-first.
 *
 * Objetivo: Praticar a convenção error-first e a conversão de exceções
 *   síncronas (JSON.parse) em erros entregues ao callback.
 *
 * Requisitos:
 *   - Sucesso: callback(null, objeto).
 *   - Arquivo inexistente: callback(err) com err.code === 'ENOENT'.
 *   - JSON inválido: callback(err) com err instanceof SyntaxError e
 *     err.path === filePath (adicione a propriedade).
 *   - O callback deve ser chamado exatamente UMA vez.
 *
 * Restrições:
 *   - Use node:fs (API de callback), não fs/promises.
 *   - Não use util.promisify.
 *
 * Resultado esperado: os testes imprimem "✔".
 *
 * Critérios de avaliação: uso correto de `return`, try/catch apenas no parse.
 */
import assert from 'node:assert/strict';
import { readFile, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export function readJson(filePath, callback) {
  // TODO: implemente aqui
  callback(new Error('Não implementado'));
}

// ——— Testes (não altere) ———
const dir = mkdtempSync(path.join(tmpdir(), 'ex01-'));
const valid = path.join(dir, 'ok.json');
const invalid = path.join(dir, 'bad.json');
writeFileSync(valid, '{"name":"node"}');
writeFileSync(invalid, '{name: node}');

let calls = 0;
readJson(valid, (err, data) => {
  calls++;
  assert.ifError(err);
  assert.deepEqual(data, { name: 'node' });
  readJson(path.join(dir, 'missing.json'), (err) => {
    assert.equal(err.code, 'ENOENT');
    readJson(invalid, (err) => {
      assert.ok(err instanceof SyntaxError);
      assert.equal(err.path, invalid);
      rmSync(dir, { recursive: true });
      setTimeout(() => {
        assert.equal(calls, 1);
        console.log('✔ exercício 01 concluído');
      }, 20);
    });
  });
});
