// Regras de validação de tarefas (puras).
import { AppError } from '../middlewares/errors.js';

export const STATUSES = ['todo', 'doing', 'done'];
const FIELDS = new Set(['title', 'description', 'status', 'dueDate']);
const SORTABLE = new Set(['createdAt', 'updatedAt', 'dueDate', 'title']);
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

function parseTask(input, { partial }) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new AppError(422, 'VALIDATION_FAILED', 'dados inválidos', ['corpo deve ser um objeto JSON']);
  }
  const details = [];
  for (const key of Object.keys(input)) if (!FIELDS.has(key)) details.push(`${key}: campo não permitido`);
  if (!partial || 'title' in input) {
    if (typeof input.title !== 'string' || input.title.trim().length < 3 || input.title.length > 120) details.push('title: texto de 3 a 120 caracteres');
  }
  if ('description' in input && input.description !== null && (typeof input.description !== 'string' || input.description.length > 2000)) {
    details.push('description: texto de até 2000 caracteres ou null');
  }
  if ('status' in input && !STATUSES.includes(input.status)) details.push(`status: um de ${STATUSES.join(', ')}`);
  if ('dueDate' in input && input.dueDate !== null && !isDate(input.dueDate)) details.push('dueDate: AAAA-MM-DD ou null');
  if (partial && Object.keys(input).length === 0) details.push('informe ao menos um campo');
  if (details.length) throw new AppError(422, 'VALIDATION_FAILED', 'dados inválidos', details);

  const clean = {};
  for (const key of FIELDS) if (key in input) clean[key] = key === 'title' ? input.title.trim() : input[key];
  return clean;
}

export const parseCreateTask = (body) => parseTask(body ?? {}, { partial: false });
export const parseUpdateTask = (body) => parseTask(body ?? {}, { partial: true });

export function parseTaskId(params) {
  if (!ID.test(params.id)) throw new AppError(404, 'NOT_FOUND', `tarefa ${params.id} não encontrada`);
  return { id: params.id.toLowerCase() };
}

export function parseListQuery(query) {
  const bad = (message) => new AppError(400, 'INVALID_QUERY', message);
  const single = (name) => {
    const value = query[name];
    if (Array.isArray(value)) throw bad(`${name} deve aparecer uma única vez`);
    return value;
  };
  const int = (name, fallback) => {
    const raw = single(name);
    if (raw === undefined) return fallback;
    if (!/^\d+$/.test(raw) || Number(raw) < 1) throw bad(`${name} deve ser inteiro positivo`);
    return Number(raw);
  };
  const status = single('status');
  if (status !== undefined && !STATUSES.includes(status)) throw bad(`status deve ser um de ${STATUSES.join(', ')}`);
  const sort = single('sort') ?? '-createdAt';
  if (!SORTABLE.has(sort.replace(/^-/, ''))) throw bad(`sort deve ser um de ${[...SORTABLE].join(', ')}`);
  const page = int('page', 1);
  const limit = Math.min(int('limit', 20), 100);
  return { status, search: single('q')?.trim() || undefined, sort, page, limit, offset: (page - 1) * limit };
}
