// Mini template engine DIDÁTICO compatível com app.engine do Express.
// Recursos: {{ var }} (escapado), {{{ var }}} (bruto), {{#each}}, {{#if}}/{{else}},
// {{> partial}} e layout. Limitação: blocos do MESMO tipo não podem ser aninhados.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Busca "a.b.c" no escopo. Dentro de #each, "this" é o item e "@index" o índice. */
function lookup(scope, key) {
  return key.split('.').reduce((value, part) => (value == null ? undefined : value[part]), scope);
}

const cache = new Map();
async function loadTemplate(file, useCache) {
  if (useCache && cache.has(file)) return cache.get(file);
  const source = await readFile(file, 'utf8');
  if (useCache) cache.set(file, source);
  return source;
}

/** Renderiza uma string de template com o escopo dado. */
export async function renderString(template, scope, { resolvePartial } = {}) {
  let output = template;

  // Partials: {{> nome}} — carregados e renderizados com o mesmo escopo.
  for (const [tag, name] of [...output.matchAll(/\{\{>\s*([\w/-]+)\s*\}\}/g)]) {
    const partial = resolvePartial ? await resolvePartial(name) : '';
    output = output.replace(tag, await renderString(partial, scope, { resolvePartial }));
  }

  // Laços: {{#each lista}}...{{/each}}
  const eachBlocks = [...output.matchAll(/\{\{#each\s+([\w.]+)\s*\}\}([\s\S]*?)\{\{\/each\}\}/g)];
  for (const [block, key, body] of eachBlocks) {
    const list = lookup(scope, key);
    const parts = await Promise.all(
      (Array.isArray(list) ? list : []).map((item, index) =>
        renderString(body, { ...scope, this: item, '@index': index }, { resolvePartial }),
      ),
    );
    output = output.replace(block, parts.join(''));
  }

  // Condicionais: {{#if cond}}...{{else}}...{{/if}}
  output = output.replace(/\{\{#if\s+([\w.@]+)\s*\}\}([\s\S]*?)(?:\{\{else\}\}([\s\S]*?))?\{\{\/if\}\}/g, (_, key, yes, no = '') => {
    const value = lookup(scope, key);
    return (Array.isArray(value) ? value.length > 0 : Boolean(value)) ? yes : no;
  });

  return output
    .replace(/\{\{\{\s*([\w.@]+)\s*\}\}\}/g, (_, key) => String(lookup(scope, key) ?? ''))
    .replace(/\{\{\s*([\w.@]+)\s*\}\}/g, (_, key) => escapeHtml(lookup(scope, key)));
}

/** Assinatura exigida pelo Express: (filePath, options, callback). */
export function renderFile(filePath, options, callback) {
  const viewsDir = Array.isArray(options.settings?.views) ? options.settings.views[0] : options.settings?.views ?? path.dirname(filePath);
  const ext = path.extname(filePath);
  const useCache = Boolean(options.cache);
  const resolvePartial = (name) => loadTemplate(path.join(viewsDir, `${name}${ext}`), useCache);

  (async () => {
    const page = await renderString(await loadTemplate(filePath, useCache), options, { resolvePartial });
    if (!options.layout) return page;
    const layout = await loadTemplate(path.join(viewsDir, `${options.layout}${ext}`), useCache);
    return renderString(layout, { ...options, body: page }, { resolvePartial });
  })().then((html) => callback(null, html), callback);
}
