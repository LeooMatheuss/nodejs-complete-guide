/**
 * Solução 01 — URLs de API e paginação
 *
 * Atenção ao detalhe de new URL(path, base): se base não termina com "/", o
 * último segmento é SUBSTITUÍDO ("https://x.com/api" + "users" → /users).
 * Por isso normalizamos a base para terminar com "/" e o path sem "/" inicial.
 */
import assert from 'node:assert/strict';

export function buildApiUrl(base, path, query = {}) {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const url = new URL(path.replace(/^\/+/, ''), normalizedBase);
  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined) continue;
    for (const item of [value].flat()) url.searchParams.append(key, String(item));
  }
  return url.href;
}

const positiveInt = (raw) => (/^\d+$/.test(raw ?? '') && Number(raw) >= 1 ? Number(raw) : null);

export function parsePagination(urlString, { maxLimit = 100 } = {}) {
  const { searchParams } = new URL(urlString);
  const page = positiveInt(searchParams.get('page')) ?? 1;
  const limit = Math.min(positiveInt(searchParams.get('limit')) ?? 20, maxLimit);
  return { page, limit, offset: (page - 1) * limit };
}

assert.equal(buildApiUrl('https://x.com/api', 'users', { q: 'joão silva', role: ['admin', 'dev'], empty: null }),
  'https://x.com/api/users?q=jo%C3%A3o+silva&role=admin&role=dev');
assert.equal(buildApiUrl('https://x.com/api/', '/users/7'), 'https://x.com/api/users/7');
assert.deepEqual(parsePagination('http://h/items?page=3&limit=10'), { page: 3, limit: 10, offset: 20 });
assert.deepEqual(parsePagination('http://h/items'), { page: 1, limit: 20, offset: 0 });
assert.deepEqual(parsePagination('http://h/items?page=-5&limit=abc'), { page: 1, limit: 20, offset: 0 });
assert.deepEqual(parsePagination('http://h/items?page=2&limit=5000'), { page: 2, limit: 100, offset: 100 });
assert.deepEqual(parsePagination('http://h/items?page=2.7&limit=10'), { page: 1, limit: 10, offset: 0 });
console.log('✔ solução 01');
