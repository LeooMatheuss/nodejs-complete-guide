/**
 * Exemplo 03 (avançado) — Criando Promises a partir de callbacks e eventos.
 *
 * Mostra:
 *   1. promisify manual de uma função error-first;
 *   2. Promise.withResolvers (Node 22+) para "esperar um evento";
 *   3. events.once, a forma nativa de transformar um evento em Promise;
 *   4. o que acontece com uma rejeição não tratada (capturada aqui para estudo).
 */
import { EventEmitter, once } from 'node:events';
import { readFile } from 'node:fs';

// 1) promisify manual — o padrão por trás de util.promisify.
function readFileAsync(path, encoding) {
  return new Promise((resolve, reject) => {
    readFile(path, encoding, (err, data) => (err ? reject(err) : resolve(data)));
  });
}
const source = await readFileAsync(import.meta.filename, 'utf8');
console.log('1) promisify manual: arquivo com', source.split('\n').length, 'linhas');

// 2) withResolvers: útil quando resolve/reject precisam ficar fora do executor.
class JobQueue extends EventEmitter {
  enqueue(job) {
    const { promise, resolve, reject } = Promise.withResolvers();
    setTimeout(() => (job.fail ? reject(new Error(`job ${job.id} falhou`)) : resolve(`job ${job.id} ok`)), 10);
    return promise;
  }
}
const queue = new JobQueue();
console.log('2) withResolvers   :', await queue.enqueue({ id: 1 }));

// 3) events.once: aguarda a próxima emissão de um evento como Promise.
const emitter = new EventEmitter();
setTimeout(() => emitter.emit('ready', { port: 3000 }), 10);
const [payload] = await once(emitter, 'ready'); // resolve com o array de argumentos
console.log('3) events.once     :', payload);

// once também REJEITA se o emissor emitir 'error' antes do evento esperado.
setTimeout(() => emitter.emit('error', new Error('falha ao iniciar')), 10);
await once(emitter, 'ready').catch((e) => console.log('   once rejeitou   :', e.message));

// 4) Rejeição não tratada. Por padrão (--unhandled-rejections=throw), ela
//    ENCERRA o processo. Aqui registramos um handler só para demonstrar.
process.once('unhandledRejection', (reason) => {
  console.log('4) unhandledRejection capturada:', reason.message);
  console.log('   em produção: registre o erro e encerre o processo de forma controlada.');
});
Promise.reject(new Error('ninguém tratou esta rejeição'));
