/**
 * Exemplo 02 (intermediário) — fork e comunicação por IPC.
 *
 * O processo principal envia textos para um processo filho contar palavras.
 * Cada requisição tem um id para correlacionar a resposta.
 */
import { fork } from 'node:child_process';
import { once } from 'node:events';

const child = fork(new URL('./workers/task-processor.js', import.meta.url), { stdio: 'inherit' });
const [ready] = await once(child, 'message');
console.log(`filho pronto (pid ${ready.pid}); pai pid ${process.pid}`);

let nextId = 0;
const pending = new Map();
child.on('message', (msg) => {
  const entry = pending.get(msg.id);
  if (!entry) return;
  pending.delete(msg.id);
  msg.error ? entry.reject(new Error(msg.error)) : entry.resolve(msg);
});

/** Envia uma tarefa e devolve uma Promise com a resposta correspondente. */
function request(payload) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    child.send({ id, ...payload });
  });
}

const results = await Promise.all([
  request({ type: 'word-count', text: 'Node é rápido e Node é leve' }),
  request({ type: 'word-count', text: 'eventos eventos eventos' }),
]);
for (const r of results) console.log(`tarefa ${r.id}: ${r.total} palavras`, r.frequency);

await request({ type: 'desconhecida' }).catch((e) => console.log('erro devolvido pelo filho:', e.message));

child.send({ type: 'shutdown' });
const [code] = await once(child, 'exit');
console.log('filho encerrou com código', code);
