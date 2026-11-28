/**
 * Exemplo 02 (intermediário) — Starvation: microtasks recursivas × setImmediate.
 *
 * Um timer de 10ms deveria disparar "logo". Medimos quanto ele realmente
 * atrasa enquanto fazemos 200 mil passos de trabalho agendados de duas formas.
 */

function run(label, schedule) {
  return new Promise((resolve) => {
    const start = performance.now();
    let timerAt = null;
    setTimeout(() => (timerAt = performance.now() - start), 10);

    let steps = 0;
    const TOTAL = 200_000;
    function step() {
      steps++;
      if (steps < TOTAL) return schedule(step);
      const finishedAt = performance.now() - start;
      // Aguarda o timer (se ainda não rodou) para reportar.
      setTimeout(() => {
        console.log(
          `${label.padEnd(16)} trabalho terminou em ${finishedAt.toFixed(0).padStart(4)}ms | ` +
            `timer de 10ms rodou em ${timerAt.toFixed(0).padStart(4)}ms`,
        );
        resolve();
      }, 15);
    }
    schedule(step);
  });
}

// Microtasks: a fila nunca esvazia até o fim → o timer espera TODO o trabalho.
await run('queueMicrotask', queueMicrotask);

// setImmediate: cada passo é uma macrotask → o loop avança e o timer roda no horário.
await run('setImmediate', setImmediate);

console.log('\nConclusão: microtasks recursivas "famintam" o Event Loop; setImmediate cede a vez.');
