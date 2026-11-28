// Regras de validação de tarefas (puras, sem HTTP).
import { unprocessable, badRequest } from '../http/errors.js';

export const STATUSES = ['todo', 'doing', 'done'];
const ALLOWED_FIELDS = new Set(['title', 'description', 'status', 'dueDate']);
const SORTABLE = new Set(['createdAt', 'updatedAt', 'dueDate', 'title']);

function isValidDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

/** Valida o corpo de criação (partial=false) ou alteração (partial=true). */
export function validateTask(input, { partial = false } = {}) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) throw unprocessable(['corpo deve ser um objeto JSON']);
  const details = [];
  for (const key of Object.keys(input)) if (!ALLOWED_FIELDS.has(key)) details.push(`${key}: campo não permitido`);

  if (!partial || 'title' in input) {
    if (typeof input.title !== 'string' || input.title.trim().length < 3 || input.title.length > 120) details.push('title: texto de 3 a 120 caracteres');
  }
  if ('description' in input && input.description !== null && (typeof input.description !== 'string' || input.description.length > 2000)) {
    details.push('description: texto de até 2000 caracteres ou null');
  }
  if ('status' in input && !STATUSES.includes(input.status)) details.push(`status: um de ${STATUSES.join(', ')}`);
  if ('dueDate' in input && input.dueDate !== null && !isValidDate(input.dueDate)) details.push('dueDate: data AAAA-MM-DD ou null');
  if (partial && Object.keys(input).length === 0) details.push('informe ao menos um campo');

  if (details.length) throw unprocessable(details);
  const clean = {};
  for (const key of ALLOWED_FIELDS) if (key in input) clean[key] = key === 'title' ? input.title.trim() : input[key];
  return clean;
}

/** Interpreta filtros, ordenação e paginação da query string. */
export function parseListQuery(searchParams) {
  const int = (name, fallback) => {
    const raw = searchParams.get(name);
    if (raw === null) return fallback;
    if (!/^\d+$/.test(raw) || Number(raw) < 1) throw badRequest(`${name} deve ser inteiro positivo`);
    return Number(raw);
  };
  const status = searchParams.get('status');
  if (status !== null && !STATUSES.includes(status)) throw badRequest(`status deve ser um de ${STATUSES.join(', ')}`);
  const sort = searchParams.get('sort') ?? '-createdAt';
  if (!SORTABLE.has(sort.replace(/^-/, ''))) throw badRequest(`sort deve ser um de ${[...SORTABLE].join(', ')} (prefixo - para decrescente)`);
  const page = int('page', 1);
  const limit = Math.min(int('limit', 20), 100);
  return { status: status ?? undefined, search: searchParams.get('q')?.trim() || undefined, sort, page, limit, offset: (page - 1) * limit };
}
