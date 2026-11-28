// Repositório em memória (interface assíncrona, igual à do projeto 04).
import { randomUUID } from 'node:crypto';

export function sortAndFilter(tasks, { status, search, sort = '-createdAt' }) {
  const field = sort.replace(/^-/, '');
  const direction = sort.startsWith('-') ? -1 : 1;
  const term = search?.toLowerCase();
  return tasks
    .filter((t) => (!status || t.status === status) && (!term || t.title.toLowerCase().includes(term)))
    .sort((a, b) => {
      const av = a[field] ?? '';
      const bv = b[field] ?? '';
      return (av > bv ? 1 : av < bv ? -1 : 0) * direction || a.id.localeCompare(b.id);
    });
}

export class MemoryTaskRepository {
  #tasks = new Map();

  async list({ offset = 0, limit = 20, ...filters } = {}) {
    const filtered = sortAndFilter([...this.#tasks.values()], filters);
    return { items: filtered.slice(offset, offset + limit).map((t) => ({ ...t })), total: filtered.length };
  }

  async findById(id) {
    const task = this.#tasks.get(id);
    return task ? { ...task } : null;
  }

  async insert(task) {
    const record = { ...task, id: task.id ?? randomUUID() };
    this.#tasks.set(record.id, record);
    return { ...record };
  }

  async replace(task) {
    if (!this.#tasks.has(task.id)) return null;
    this.#tasks.set(task.id, { ...task });
    return { ...task };
  }

  async delete(id) {
    return this.#tasks.delete(id);
  }
}
