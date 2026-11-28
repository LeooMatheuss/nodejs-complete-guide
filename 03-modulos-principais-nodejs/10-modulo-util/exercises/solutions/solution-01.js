/**
 * Solução 01 — promisifyAll
 *
 * Percorremos a cadeia de protótipos até Object.prototype, coletando nomes de
 * funções (exceto constructor). Cada método é ligado ao objeto original
 * (bind) antes de ser promisificado.
 */
import assert from 'node:assert/strict';
import util from 'node:util';

export function promisifyAll(obj) {
  const result = {};
  for (let proto = obj; proto && proto !== Object.prototype; proto = Object.getPrototypeOf(proto)) {
    for (const key of Object.getOwnPropertyNames(proto)) {
      if (key === 'constructor' || key in result) continue; // o mais próximo vence
      const value = obj[key];
      if (typeof value === 'function') result[key] = util.promisify(value.bind(obj));
    }
  }
  return result;
}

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
console.log('✔ solução 01');
