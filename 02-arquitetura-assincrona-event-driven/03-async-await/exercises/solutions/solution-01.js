/**
 * Solução 01 — Paralelizando com dependências
 *
 * Grafo de dependências:
 *   nível 1: getUser ─┬─ getNotifications (independentes)
 *   nível 2: getOrders(user.id), getRecommendations(user.id)
 *
 * Iniciamos getNotifications sem await e só o aguardamos no fim: ele corre em
 * paralelo com os dois níveis. Total ≈ 100ms.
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
  const notificationsPromise = getNotifications(); // começa já
  const user = await getUser();
  const [orders, recommendations, notifications] = await Promise.all([
    getOrders(user.id),
    getRecommendations(user.id),
    notificationsPromise, // aguardada junto: se rejeitar, Promise.all trata
  ]);
  return { user, notifications, orders, recommendations };
}

const expected = await buildDashboardSlow();
const start = performance.now();
const actual = await buildDashboard();
const elapsed = performance.now() - start;
assert.deepEqual(actual, expected);
assert.ok(elapsed < 130, `demorou ${elapsed.toFixed(0)}ms`);
console.log(`✔ solução 01 em ${elapsed.toFixed(0)}ms`);
