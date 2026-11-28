/**
 * Solução 01 — Leitura de JSON error-first
 */
import assert from 'node:assert/strict';
import { readFile, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export function readJson(filePath, callback) {
  readFile(filePath, 'utf8', (err, text) => {
    if (err) return callback(err);
    let data;
    try {
      data = JSON.parse(text);
    } catch (parseError) {
      parseError.path = filePath; // contexto ajuda a depurar
      return callback(parseError);
    }
    callback(null, data); // fora do try/catch de propósito
  });
}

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
        console.log('✔ solução 01');
      }, 20);
    });
  });
});
