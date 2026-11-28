// Processo filho usado pelo exemplo 02 (iniciado com child_process.fork).
// Recebe tarefas pelo canal IPC (process.on('message')) e responde com process.send.

if (!process.send) {
  console.error('Este script deve ser iniciado com child_process.fork().');
  process.exit(1);
}

process.on('message', (message) => {
  if (message.type === 'shutdown') {
    process.disconnect(); // encerra o canal IPC → o processo termina naturalmente
    return;
  }
  if (message.type === 'word-count') {
    const words = message.text.trim().split(/\s+/).filter(Boolean);
    const frequency = {};
    for (const w of words) frequency[w.toLowerCase()] = (frequency[w.toLowerCase()] ?? 0) + 1;
    process.send({ id: message.id, pid: process.pid, total: words.length, frequency });
    return;
  }
  process.send({ id: message.id, error: `tipo de tarefa desconhecido: ${message.type}` });
});

process.send({ type: 'ready', pid: process.pid });
