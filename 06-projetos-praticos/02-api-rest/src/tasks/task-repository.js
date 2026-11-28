// Repositório em memória. A interface é assíncrona de propósito: o projeto 04
// troca esta implementação por uma persistente sem alterar as rotas.
import { randomUUID } from 'node:crypto';

export class InMemoryTaskRepository {
  #tasks = new Map();
  #now;

  constructor({ now = () => new Date() } = {}) {
    this.#now = now;
  }

  async list({ status, search, sort = '-createdAt', offset = 0, limit = 20 } = {}) {
    const field = sort.replace(/^-/, '');
    const direction = sort.startsWith('-') ? -1 : 1;
    const term = search?.toLowerCase();
    const filtered = [...this.#tasks.values()]
      .filter((t) => (!status || t.status === status) && (!term || t.title.toLowerCase().includes(term)))
      .sort((a, b) => {
        const av = a[field] ?? '';
        const bv = b[field] ?? '';
        return (av > bv ? 1 : av < bv ? -1 : 0) * direction || a.id.localeCompare(b.id);
      });
    return { items: filtered.slice(offset, offset + limit).map((t) => ({ ...t })), total: filtered.length };
  }

  async findById(id) {
    const task = this.#tasks.get(id);
    return task ? { ...task } : null;
  }

  async create(data) {
    const timestamp = this.#now().toISOString();
    const task = { id: randomUUID(), description: null, status: 'todo', dueDate: null, ...data, createdAt: timestamp, updatedAt: timestamp };
    this.#tasks.set(task.id, task);
    return { ...task };
  }

  async update(id, changes) {
    const current = this.#tasks.get(id);
    if (!current) return null;
    const updated = { ...current, ...changes, id, createdAt: current.createdAt, updatedAt: this.#now().toISOString() };
    this.#tasks.set(id, updated);
    return { ...updated };
  }

  async delete(id) {
    return this.#tasks.delete(id);
  }
}
