/**
 * Exercício 01 — promisifyAll                        Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `promisifyAll(obj)` que devolve um NOVO objeto com
 *   as mesmas funções de `obj`, mas retornando Promises (estilo error-first
 *   convertido), preservando `this`.
 *
 * Objetivo: Aplicar util.promisify a um cliente legado inteiro.
 *
 * Requisitos:
 *   - Apenas propriedades que são funções são convertidas.
 *   - Funcionar com métodos definidos na classe (protótipo), não só em
 *     propriedades próprias.
 *   - `this` dentro dos métodos deve continuar sendo `obj`.
 *   - Não alterar `obj` original.
 *
 * Restrições:
 *   - Use util.promisify.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: preserva this, percorre o protótipo, não muta a entrada.
 */
import assert from 'node:assert/strict';
import util from 'node:util';

export function promisifyAll(obj) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
class LegacyDb {
  constructor() {
    this.name = 'legacy';
  }
  get(id, cb) {
    setImmediate(() => (id ? cb(null, `${this.name}:${id}`) : cb(new Error('id obrigatório'))));
  }
  count(cb) {
    setImmediate(() => cb(null, 3));
  }
}
const db = new LegacyDb();
const asyncDb = promisifyAll(db);
assert.equal(await asyncDb.get(1), 'legacy:1');
assert.equal(await asyncDb.count(), 3);
await assert.rejects(asyncDb.get(0), { message: 'id obrigatório' });
assert.equal(typeof db.get(1, () => {}), 'undefined', 'o original continua com callbacks');
assert.equal(asyncDb.name, undefined, 'só funções são expostas');
console.log('✔ exercício 01 concluído');
