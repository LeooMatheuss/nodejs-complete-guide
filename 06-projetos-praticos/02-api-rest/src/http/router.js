// Roteador mínimo: método + padrão com parâmetros (":id"). Responde 405 com
// Allow quando o caminho existe para outro método.
import { HttpError } from './errors.js';

function compile(pattern) {
  const names = [];
  const source = pattern
    .split('/')
    .map((segment) => {
      if (!segment.startsWith(':')) return segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      names.push(segment.slice(1));
      return '([^/]+)';
    })
    .join('/');
  return { regex: new RegExp(`^${source}/?$`), names };
}

export class Router {
  #routes = [];

  add(method, pattern, handler) {
    this.#routes.push({ method, handler, ...compile(pattern) });
    return this;
  }

  get(pattern, handler) { return this.add('GET', pattern, handler); }
  post(pattern, handler) { return this.add('POST', pattern, handler); }
  patch(pattern, handler) { return this.add('PATCH', pattern, handler); }
  delete(pattern, handler) { return this.add('DELETE', pattern, handler); }

  /** Devolve { handler, params } ou lança 404/405. */
  match(method, pathname) {
    const allowed = new Set();
    for (const route of this.#routes) {
      const m = route.regex.exec(pathname);
      if (!m) continue;
      if (route.method !== method) {
        allowed.add(route.method);
        continue;
      }
      const params = {};
      route.names.forEach((name, i) => {
        params[name] = decodeURIComponent(m[i + 1]);
      });
      return { handler: route.handler, params };
    }
    if (allowed.size) {
      const error = new HttpError(405, 'METHOD_NOT_ALLOWED', `método ${method} não permitido`);
      error.headers = { allow: [...allowed].join(', ') };
      throw error;
    }
    throw new HttpError(404, 'NOT_FOUND', `rota ${method} ${pathname} não encontrada`);
  }
}
