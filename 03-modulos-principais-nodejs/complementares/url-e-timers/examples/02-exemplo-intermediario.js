/**
 * Exemplo 02 (intermediário) — Timers na prática.
 */
import { setTimeout as sleep, setInterval as every } from 'node:timers/promises';

// 1) O atraso é um MÍNIMO.
let t = performance.now();
await sleep(10);
console.log(`1) sleep(10) levou ${(performance.now() - t).toFixed(1)} ms`);

t = performance.now();
const late = new Promise((resolve) => setTimeout(() => resolve(performance.now() - t), 10));
const end = performance.now() + 50;
while (performance.now() < end); // loop ocupado por 50ms
console.log(`   com o loop ocupado por 50ms, o timer de 10ms disparou após ${(await late).toFixed(1)} ms`);

// 2) unref: um timer de manutenção não deve impedir o processo de terminar.
const cleanup = setInterval(() => console.log('   (limpeza de cache)'), 60_000);
cleanup.unref();
console.log('2) intervalo de 60s com unref() — o script não fica preso esperando por ele');

// 3) refresh: reinicia a contagem (útil para timeout de inatividade).
let idleFired = false;
const idle = setTimeout(() => (idleFired = true), 40);
for (let i = 0; i < 3; i++) {
  await sleep(25);
  idle.refresh(); // "houve atividade": empurra o prazo
}
await sleep(10);
console.log('3) timeout de inatividade disparou?', idleFired, '(refresh manteve a sessão ativa)');
await sleep(40);
console.log('   após 40ms sem atividade:', idleFired);

// 4) Cancelamento com AbortSignal.
const controller = new AbortController();
setTimeout(() => controller.abort(), 20);
try {
  await sleep(1_000, null, { signal: controller.signal });
} catch (error) {
  console.log('4) sleep cancelado:', error.name);
}

// 5) Intervalo como async iterator — break encerra e limpa o timer.
const ticks = [];
for await (const startTime of every(15, Date.now())) {
  ticks.push(ticks.length + 1);
  if (ticks.length === 3) break;
}
console.log('5) ticks do intervalo:', ticks);
