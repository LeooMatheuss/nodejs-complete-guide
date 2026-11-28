/**
 * Exercício 01 — Paralelizando com dependências   Nível 2 (aplicação prática)
 *
 * Enunciado: `buildDashboardSlow` monta um painel chamando 4 serviços em
 *   sequência (~200ms). Implemente `buildDashboard` com o MESMO resultado,
 *   paralelizando o que for independente.
 *
 * Objetivo: Identificar dependências reais entre operações assíncronas.
 *
 * Requisitos:
 *   - getUser e getNotifications são independentes entre si.
 *   - getOrders e getRecommendations dependem de user.id.
 *   - Resultado idêntico ao da versão lenta.
 *   - Tempo total < 130ms (dois "níveis" de 50ms + folga).
 *
 * Restrições:
 *   - Não altere as funções de serviço.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: paralelismo máximo respeitando dependências.
 */
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

const getUser = async () => (await delay(50), { id: 7, name: 'Ana' });
const getNotifications = async () => (await delay(50), ['bem-vinda']);
const getOrders = async (userId) => (await delay(50), [`pedido-${userId}-1`]);
const getRecommendations = async (userId) => (await delay(50), [`produto-${userId * 2}`]);

export async function buildDashboardSlow() {
  const user = await getUser();
  const notifications = await getNotifications();
  const orders = await getOrders(user.id);
  const recommendations = await getRecommendations(user.id);
  return { user, notifications, orders, recommendations };
}

export async function buildDashboard() {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const expected = await buildDashboardSlow();
const start = performance.now();
const actual = await buildDashboard();
const elapsed = performance.now() - start;
assert.deepEqual(actual, expected);
assert.ok(elapsed < 130, `demorou ${elapsed.toFixed(0)}ms`);
console.log(`✔ exercício 01 concluído em ${elapsed.toFixed(0)}ms`);
