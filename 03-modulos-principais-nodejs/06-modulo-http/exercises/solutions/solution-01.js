/**
 * Solução 01 — Roteador mínimo
 *
 * Cada padrão é convertido em uma RegExp com grupos nomeados:
 *   "/users/:id" → /^\/users\/(?<id>[^/]+)\/?$/
 * Caracteres especiais do padrão são escapados para evitar regex injection.
 */
import assert from 'node:assert/strict';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function compile(pattern) {
  const source = pattern
    .replace(/\/+$/, '')
    .split('/')
    .map((segment) => (segment.startsWith(':') ? `(?<${segment.slice(1)}>[^/]+)` : escapeRegex(segment)))
    .join('\\/');
  return new RegExp(`^${source}\\/?$`);
}

export function createRouter() {
  const routes = [];
  return {
    add(method, pattern, handler) {
      routes.push({ method: method.toUpperCase(), regex: compile(pattern), handler });
      return this;
    },
    match(method, pathname) {
      const allowed = [];
      for (const route of routes) {
        const m = route.regex.exec(pathname);
        if (!m) continue;
        if (route.method !== method.toUpperCase()) {
          allowed.push(route.method);
          continue;
        }
        const params = Object.fromEntries(Object.entries(m.groups ?? {}).map(([k, v]) => [k, decodeURIComponent(v)]));
        return { handler: route.handler, params };
      }
      return allowed.length ? { allowed } : null;
    },
  };
}

const router = createRouter();
const list = () => 'list';
const show = () => 'show';
const comment = () => 'comment';
router.add('GET', '/users', list);
router.add('get', '/users/:id', show);
router.add('POST', '/users/:id/comments/:commentId', comment);

assert.equal(router.match('GET', '/users').handler, list);
assert.equal(router.match('GET', '/users/').handler, list);
assert.deepEqual(router.match('GET', '/users/42').params, { id: '42' });
assert.deepEqual(router.match('GET', '/users/ana%20maria').params, { id: 'ana maria' });
assert.deepEqual(router.match('POST', '/users/7/comments/9').params, { id: '7', commentId: '9' });
assert.deepEqual(router.match('DELETE', '/users/7'), { allowed: ['GET'] });
assert.equal(router.match('GET', '/products'), null);
assert.equal(router.match('GET', '/users/1/2'), null);
console.log('✔ solução 01');
