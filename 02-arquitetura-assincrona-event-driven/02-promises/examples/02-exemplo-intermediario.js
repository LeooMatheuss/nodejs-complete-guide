/**
 * Exemplo 02 (intermediário) — Combinadores em um cenário de microsserviços.
 *
 * Cenário: a página de um produto precisa de dados de vários serviços.
 * Os serviços são simulados com latência e falhas configuráveis.
 */
import { setTimeout as delay } from 'node:timers/promises';

/** Simula um serviço HTTP que responde após `ms` ou falha. */
async function callService(name, ms, { fail = false } = {}) {
  await delay(ms);
  if (fail) throw new Error(`${name} indisponível`);
  return { service: name, ms };
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timeout de ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Promise.all — dados obrigatórios: paralelo, falha se qualquer um falhar.
console.time('Promise.all');
const [product, price, stock] = await Promise.all([
  callService('catalogo', 50),
  callService('precos', 30),
  callService('estoque', 40),
]);
console.timeEnd('Promise.all'); // ~50ms (o mais lento), não 120ms (a soma)
console.log('  all →', product.service, price.service, stock.service);

try {
  await Promise.all([callService('catalogo', 20), callService('precos', 10, { fail: true })]);
} catch (error) {
  console.log('  all falhou rápido →', error.message);
}

// Promise.allSettled — dados opcionais: queremos o que der certo.
const extras = await Promise.allSettled([
  callService('avaliacoes', 20),
  callService('recomendacoes', 30, { fail: true }),
  callService('frete', 10),
]);
for (const r of extras) {
  console.log('  allSettled →', r.status === 'fulfilled' ? `✔ ${r.value.service}` : `✖ ${r.reason.message}`);
}

// Promise.race — timeout: o serviço lento perde para o relógio.
try {
  await withTimeout(callService('relatorio-lento', 200), 50);
} catch (error) {
  console.log('  race →', error.message);
}

// Promise.any — redundância: o primeiro espelho que FUNCIONAR vence.
const mirror = await Promise.any([
  callService('espelho-eua', 15, { fail: true }),
  callService('espelho-br', 40),
  callService('espelho-eu', 60),
]);
console.log('  any →', mirror.service);

try {
  await Promise.any([callService('a', 5, { fail: true }), callService('b', 5, { fail: true })]);
} catch (error) {
  // AggregateError agrupa todos os motivos.
  console.log('  any falhou →', error.constructor.name, error.errors.map((e) => e.message));
}
