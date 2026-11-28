// Testes da biblioteca (não são publicados: "files" inclui apenas src/).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatBRL, parseBRL } from '../src/index.js';

test('formatBRL formata em reais', () => {
  assert.equal(formatBRL(1234.5), 'R$ 1.234,50');
  assert.throws(() => formatBRL('10'), TypeError);
});

test('parseBRL faz o caminho inverso', () => {
  assert.equal(parseBRL('R$ 1.234,50'), 1234.5);
  assert.throws(() => parseBRL('abc'), TypeError);
});
