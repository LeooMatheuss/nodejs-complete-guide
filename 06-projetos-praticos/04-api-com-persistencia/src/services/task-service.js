// Regras de negócio de tarefas — independentes de HTTP e do armazenamento.
import { randomUUID } from 'node:crypto';
import { notFound } from '../middlewares/errors.js';

export class TaskService {
  #repository;
  #now;

  constructor({ repository, now = () => new Date() }) {
    this.#repository = repository;
    this.#now = now;
  }

  async list(query) {
    const { items, total } = await this.#repository.list(query);
    return { data: items, meta: { page: query.page, limit: query.limit, total, totalPages: Math.max(Math.ceil(total / query.limit), 1) } };
  }

  async get(id) {
    const task = await this.#repository.findById(id);
    if (!task) throw notFound(`tarefa ${id} não encontrada`);
    return task;
  }

  async create(data) {
    const timestamp = this.#now().toISOString();
    const status = data.status ?? 'todo';
    return this.#repository.insert({
      id: randomUUID(),
      title: data.title,
      description: data.description ?? null,
      status,
      dueDate: data.dueDate ?? null,
      completedAt: status === 'done' ? timestamp : null, // regra: concluída registra a data
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  }

  async update(id, changes) {
    const current = await this.get(id);
    const timestamp = this.#now().toISOString();
    const next = { ...current, ...changes, id: current.id, createdAt: current.createdAt, updatedAt: timestamp };
    // Regra: entrar em "done" registra completedAt; sair de "done" limpa.
    if (changes.status && changes.status !== current.status) next.completedAt = changes.status === 'done' ? timestamp : null;
    return this.#repository.replace(next);
  }

  async remove(id) {
    if (!(await this.#repository.delete(id))) throw notFound(`tarefa ${id} não encontrada`);
  }
}
