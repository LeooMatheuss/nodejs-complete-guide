// Testes dos utilitários usados pelos scripts de validação.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { githubSlug, headingsOf, stripCodeBlocks } from './lib.js';
import { lessonPaths, modules } from './curriculum.js';

test('githubSlug gera âncoras no formato do GitHub', () => {
  assert.equal(githubSlug('Explicação linha por linha'), 'explicação-linha-por-linha');
  assert.equal(githubSlug('Sintaxe e principais características'), 'sintaxe-e-principais-características');
  assert.equal(githubSlug('04 — EventEmitter e `on`'), '04--eventemitter-e-on');
});

test('headingsOf numera títulos repetidos e ignora blocos de código', () => {
  const md = '# A\n## B\n```md\n## Falso\n```\n## B\n';
  assert.deepEqual([...headingsOf(md)], ['a', 'b', 'b-1']);
});

test('stripCodeBlocks remove blocos e código inline', () => {
  assert.equal(stripCodeBlocks('x `[a](b)` y\n```\n[c](d)\n```\n').includes('[a](b)'), false);
});

test('currículo tem 29 aulas e caminhos únicos', () => {
  const paths = lessonPaths();
  assert.equal(paths.length, 29);
  assert.equal(new Set(paths).size, paths.length);
  assert.equal(modules.length, 5);
});
