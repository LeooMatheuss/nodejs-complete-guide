/**
 * Exercício 02 — Redação de dados sensíveis         Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `redact(value, keys = ['password', 'token', 'authorization'])`
 *   que devolve uma CÓPIA profunda de `value` substituindo o valor de
 *   qualquer propriedade cujo nome esteja em `keys` (sem diferenciar
 *   maiúsculas) por '[REDACTED]'.
 *
 * Objetivo: Proteger logs contra vazamento de segredos.
 *
 * Requisitos:
 *   - Percorrer objetos e arrays aninhados.
 *   - Não modificar o objeto original.
 *   - Suportar referências circulares (substituir por '[Circular]').
 *   - Preservar Date como Date (cópia) e valores primitivos.
 *
 * Restrições:
 *   - Não use structuredClone nem bibliotecas.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: imutabilidade, ciclos, case-insensitive.
 */
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';

export function redact(value, keys = ['password', 'token', 'authorization']) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const input = {
  user: 'ana',
  Password: '123',
  createdAt: new Date('2026-01-01T00:00:00Z'),
  headers: { Authorization: 'Bearer abc', accept: 'json' },
  sessions: [{ token: 't1', ip: '10.0.0.1' }, { token: 't2' }],
};
input.self = input;
const output = redact(input);
assert.equal(output.Password, '[REDACTED]');
assert.equal(output.headers.Authorization, '[REDACTED]');
assert.equal(output.headers.accept, 'json');
assert.deepEqual(output.sessions, [{ token: '[REDACTED]', ip: '10.0.0.1' }, { token: '[REDACTED]' }]);
assert.equal(output.self, '[Circular]');
assert.ok(output.createdAt instanceof Date && output.createdAt !== input.createdAt);
assert.equal(input.Password, '123', 'original não pode mudar');
assert.ok(isDeepStrictEqual(redact([1, 'a', null]), [1, 'a', null]));
console.log('✔ exercício 02 concluído');
