// Tarefa simulada usada pelo projeto de demonstração.
// Uso: node scripts/task.js <nome> <ms> [--fail]
const [name = 'tarefa', ms = '50'] = process.argv.slice(2);
const fail = process.argv.includes('--fail');
const event = process.env.npm_lifecycle_event ?? '(fora do npm)';

console.log(`→ ${name} iniciado (evento: ${event})`);
setTimeout(() => {
  if (fail) {
    console.error(`✖ ${name} falhou`);
    process.exitCode = 1;
    return;
  }
  console.log(`✔ ${name} concluído em ${ms}ms`);
}, Number(ms));
