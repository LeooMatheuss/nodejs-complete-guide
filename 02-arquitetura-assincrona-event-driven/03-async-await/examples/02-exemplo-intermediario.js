/**
 * Exemplo 02 (intermediário) — Sequencial × paralelo e a armadilha do forEach.
 *
 * Cenário: enriquecer 5 pedidos consultando um "serviço de frete" (simulado,
 * 50ms por chamada).
 */
import { setTimeout as delay } from 'node:timers/promises';

const orders = [101, 102, 103, 104, 105];
const quoteShipping = async (orderId) => {
  await delay(50);
  return { orderId, shipping: (orderId % 7) * 3.5 };
};

// 1) Sequencial: cada await espera o anterior → ~250ms.
let t = performance.now();
const sequential = [];
for (const id of orders) sequential.push(await quoteShipping(id));
console.log(`sequencial: ${(performance.now() - t).toFixed(0)}ms`);

// 2) Paralelo: todas as chamadas começam juntas → ~50ms.
t = performance.now();
const parallel = await Promise.all(orders.map(quoteShipping));
console.log(`paralelo  : ${(performance.now() - t).toFixed(0)}ms`);
console.log('resultados iguais?', JSON.stringify(sequential) === JSON.stringify(parallel));

// 3) Armadilha: forEach ignora as Promises retornadas pelo callback async.
const collected = [];
orders.forEach(async (id) => collected.push(await quoteShipping(id)));
console.log(`forEach "terminou" com ${collected.length} itens (ainda não esperou nada!)`);
await delay(80);
console.log(`…80ms depois: ${collected.length} itens. forEach nunca deve ser usado com async.`);

// 4) Paralelo com tolerância a falhas: allSettled + await.
const flaky = async (id) => {
  await delay(10);
  if (id === 103) throw new Error(`frete indisponível para ${id}`);
  return id;
};
const settled = await Promise.allSettled(orders.map(flaky));
const failed = settled.filter((r) => r.status === 'rejected').map((r) => r.reason.message);
console.log('falhas parciais:', failed);
