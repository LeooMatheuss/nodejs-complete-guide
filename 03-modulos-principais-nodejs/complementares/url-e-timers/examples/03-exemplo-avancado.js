/**
 * Exemplo 03 (avançado) — Validação de URL (SSRF básico), debounce, throttle
 * e polling sem sobreposição.
 */
import { setTimeout as sleep } from 'node:timers/promises';
import { isIP } from 'node:net';

// ——— 1) URLs fornecidas por usuários (ex.: cadastro de webhook) ———
const PRIVATE_V4 = [/^10\./, /^127\./, /^169\.254\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./, /^0\./];

export function validateWebhookUrl(input) {
  if (!URL.canParse(input)) return { ok: false, reason: 'URL inválida' };
  const url = new URL(input);
  if (url.protocol !== 'https:') return { ok: false, reason: 'apenas https' };
  if (url.username || url.password) return { ok: false, reason: 'credenciais na URL não são permitidas' };
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal')) return { ok: false, reason: 'host interno' };
  if (isIP(host) === 4 && PRIVATE_V4.some((r) => r.test(host))) return { ok: false, reason: 'IP privado' };
  if (isIP(host) === 6 && (host === '::1' || /^f[cd]/i.test(host) || /^fe80/i.test(host))) return { ok: false, reason: 'IP privado' };
  // ⚠ Insuficiente sozinho: um domínio público pode RESOLVER para IP privado.
  // Em produção, resolva o DNS e valide o IP final antes de conectar.
  return { ok: true, url: url.href };
}

console.log('— validação de URL —');
for (const candidate of ['https://hooks.exemplo.com/recebe', 'http://hooks.exemplo.com', 'https://127.0.0.1/admin', 'https://[::1]/', 'https://user:pass@x.com', 'https://169.254.169.254/latest/meta-data', 'nada']) {
  const r = validateWebhookUrl(candidate);
  console.log(`${r.ok ? '✔' : '✖'} ${candidate.padEnd(42)} ${r.ok ? '' : r.reason}`);
}

// ——— 2) Debounce: executa só depois de `ms` sem novas chamadas ———
export function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// ——— 3) Throttle: no máximo uma execução a cada `ms` ———
export function throttle(fn, ms) {
  let last = -Infinity;
  return (...args) => {
    const now = performance.now();
    if (now - last >= ms) {
      last = now;
      fn(...args);
    }
  };
}

console.log('\n— debounce × throttle (20 chamadas, uma a cada 5ms) —');
const saved = [];
const logged = [];
const save = debounce((v) => saved.push(v), 30);
const log = throttle((v) => logged.push(v), 30);
for (let i = 1; i <= 20; i++) {
  save(i);
  log(i);
  await sleep(5);
}
await sleep(40);
console.log('debounce executou com:', saved, '(apenas a última, após a pausa)');
console.log('throttle executou com:', logged, '(uma a cada ~30ms)');

// ——— 4) Polling sem sobreposição ———
async function poll(task, intervalMs, { signal }) {
  while (!signal.aborted) {
    const started = performance.now();
    await task();
    const elapsed = performance.now() - started;
    await sleep(Math.max(0, intervalMs - elapsed), undefined, { signal }).catch(() => {});
  }
}

console.log('\n— polling (tarefa de 30ms, intervalo de 20ms) —');
let running = 0;
let maxRunning = 0;
let runs = 0;
const controller = new AbortController();
setTimeout(() => controller.abort(), 150);
await poll(
  async () => {
    running++;
    maxRunning = Math.max(maxRunning, running);
    runs++;
    await sleep(30);
    running--;
  },
  20,
  { signal: controller.signal },
);
console.log(`execuções: ${runs} | máximo simultâneo: ${maxRunning} (com setInterval seriam sobrepostas)`);
