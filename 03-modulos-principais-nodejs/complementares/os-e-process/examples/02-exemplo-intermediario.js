/**
 * Exemplo 02 (intermediário) — Medindo tempo, CPU e memória.
 */
import { setTimeout as delay } from 'node:timers/promises';

/** Mede tempo de parede (wall time) e tempo de CPU de uma função. */
async function profile(label, fn) {
  const cpuBefore = process.cpuUsage();
  const start = process.hrtime.bigint(); // nanossegundos, monotônico
  const result = await fn();
  const wallMs = Number(process.hrtime.bigint() - start) / 1e6;
  const cpu = process.cpuUsage(cpuBefore); // diferença em microssegundos
  const cpuMs = (cpu.user + cpu.system) / 1000;
  console.log(`${label.padEnd(26)} parede ${wallMs.toFixed(1).padStart(7)} ms | CPU ${cpuMs.toFixed(1).padStart(7)} ms`);
  return result;
}

// I/O (espera): tempo de parede alto, CPU baixa.
await profile('espera de 100ms (I/O)', () => delay(100));

// CPU-bound: parede ≈ CPU.
await profile('cálculo (CPU)', () => {
  let x = 0;
  for (let i = 0; i < 2e7; i++) x += Math.sqrt(i);
  return x;
});

// Memória: crescimento do heap ao reter objetos.
const heap = () => (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1);
console.log(`\nheapUsed inicial          : ${heap()} MiB`);
const retained = Array.from({ length: 300_000 }, (_, i) => ({ id: i, name: `item-${i}` }));
console.log(`após reter 300 mil objetos: ${heap()} MiB`);
retained.length = 0; // libera as referências; o GC recupera quando achar necessário
console.log('(a memória volta a cair quando o garbage collector rodar)');
