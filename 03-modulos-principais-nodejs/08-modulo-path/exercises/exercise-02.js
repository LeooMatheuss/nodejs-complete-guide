/**
 * Exercício 02 — isInside robusto                   Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `isInside(base, target, pathImpl = path)` que devolve
 *   true se `target` estiver DENTRO de `base` (não igual a ela).
 *
 * Objetivo: Construir a peça central de qualquer proteção contra path traversal.
 *
 * Requisitos:
 *   - Funcionar com pathImpl = path.posix e path.win32.
 *   - '/srv/app-secrets' NÃO está dentro de '/srv/app'.
 *   - Caminhos com '..' devem ser resolvidos antes da comparação.
 *   - No Windows, outra unidade (D:\) nunca está dentro de C:\.
 *
 * Restrições:
 *   - Não use startsWith sobre os caminhos completos.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: todos os casos de borda tratados.
 */
import assert from 'node:assert/strict';
import path from 'node:path';

export function isInside(base, target, pathImpl = path) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const { posix, win32 } = path;
assert.equal(isInside('/srv/app', '/srv/app/public/a.txt', posix), true);
assert.equal(isInside('/srv/app', '/srv/app', posix), false);
assert.equal(isInside('/srv/app', '/srv/app-secrets/key', posix), false);
assert.equal(isInside('/srv/app', '/srv/app/public/../../etc/passwd', posix), false);
assert.equal(isInside('/srv/app', '/srv/app/x/../y', posix), true);
assert.equal(isInside('C:\\app', 'C:\\app\\data\\f.txt', win32), true);
assert.equal(isInside('C:\\app', 'D:\\app\\data', win32), false);
assert.equal(isInside('C:\\app', 'C:\\APP\\data', win32), true); // Windows não diferencia maiúsculas
console.log('✔ exercício 02 concluído');
