/**
 * Solução 02 — Redação de dados sensíveis
 *
 * Usamos um WeakSet com os objetos do CAMINHO atual (ancestrais) para
 * detectar ciclos. Removemos ao sair, para que o mesmo objeto referenciado
 * em dois ramos diferentes (sem ciclo) seja copiado normalmente.
 */
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';

export function redact(value, keys = ['password', 'token', 'authorization']) {
  const sensitive = new Set(keys.map((k) => k.toLowerCase()));
  const ancestors = new WeakSet();

  function walk(current) {
    if (current === null || typeof current !== 'object') return current;
    if (current instanceof Date) return new Date(current.getTime());
    if (ancestors.has(current)) return '[Circular]';

    ancestors.add(current);
    let copy;
    if (Array.isArray(current)) {
      copy = current.map(walk);
    } else {
      copy = {};
      for (const [key, val] of Object.entries(current)) {
        copy[key] = sensitive.has(key.toLowerCase()) ? '[REDACTED]' : walk(val);
      }
    }
    ancestors.delete(current);
    return copy;
  }
  return walk(value);
}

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
console.log('✔ solução 02');
