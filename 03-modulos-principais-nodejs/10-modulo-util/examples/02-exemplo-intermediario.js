/**
 * Exemplo 02 (intermediário) — promisify, callbackify e promisify.custom.
 */
import util from 'node:util';
import { execFile } from 'node:child_process';
import dns from 'node:dns';

// 1) promisify em uma função error-first própria.
function legacyLookupUser(id, callback) {
  setTimeout(() => (id > 0 ? callback(null, { id, name: `user-${id}` }) : callback(new Error('id inválido'))), 5);
}
const lookupUser = util.promisify(legacyLookupUser);
console.log('1) promisify          :', await lookupUser(7));
await lookupUser(-1).catch((e) => console.log('   rejeição           :', e.message));

// 2) promisify.custom: algumas funções nativas definem a própria versão Promise.
//    setTimeout(cb, ms, value) não é error-first, mas promisify(setTimeout) funciona:
const sleep = util.promisify(setTimeout);
console.log('2) promisify(setTimeout):', await sleep(5, 'acordei'));
//    execFile entrega (err, stdout, stderr) — a versão custom devolve { stdout, stderr }.
const run = util.promisify(execFile);
const { stdout } = await run(process.execPath, ['-p', '1 + 1']);
console.log('   promisify(execFile) :', stdout.trim());

// 3) Definindo promisify.custom na sua função.
function legacyReadConfig(callback) {
  callback(null, 'conteúdo');
}
legacyReadConfig[util.promisify.custom] = async () => ({ fromCustom: true });
console.log('3) custom próprio     :', await util.promisify(legacyReadConfig)());

// 4) Cuidado com `this`: métodos precisam de bind.
class Repository {
  prefix = 'repo';
  find(id, cb) {
    // Lemos `this` de forma síncrona: sem bind, `this` é undefined e o erro
    // é lançado dentro do executor da Promise criada por promisify → rejeição.
    // (Se fosse lido dentro do setImmediate, seria uma exceção NÃO capturada.)
    const key = `${this.prefix}:${id}`;
    setImmediate(() => cb(null, key));
  }
}
const repo = new Repository();
const findUnbound = util.promisify(repo.find);
await findUnbound(1).then(
  (v) => console.log('4) sem bind           :', v),
  (e) => console.log('4) sem bind           : erro →', e.constructor.name, '-', e.message),
);
console.log('   com bind           :', await util.promisify(repo.find.bind(repo))(1));

// 5) callbackify: expor uma função async para código legado.
const getTotal = util.callbackify(async (items) => items.reduce((s, i) => s + i, 0));
getTotal([10, 20, 30], (err, total) => console.log('5) callbackify        :', err ?? total));

// 6) Para APIs nativas, prefira a versão /promises quando existe.
const { address } = await dns.promises.lookup('localhost');
console.log('6) dns.promises       :', address);
