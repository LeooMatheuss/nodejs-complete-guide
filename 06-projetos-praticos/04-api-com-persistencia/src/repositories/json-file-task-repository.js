// Repositório persistente em arquivo JSON.
//
// Estratégia:
//   - O arquivo é carregado uma vez em memória (Map) na abertura.
//   - Leituras usam a memória (rápidas).
//   - Escritas são SERIALIZADAS em uma fila: cada mutação espera a anterior
//     e grava o arquivo inteiro de forma ATÔMICA (temporário + rename).
//   - Uma mutação só é confirmada (e visível) depois de gravada no disco.
//   - O arquivo tem versão de esquema para permitir migrações futuras.
//
// Adequado para protótipos, ferramentas internas e baixo volume de escrita em
// UMA instância. Para concorrência real entre processos, consultas complexas
// ou volume alto, use um banco de dados (SQLite, PostgreSQL...).
import { readFile, writeFile, rename, rm, mkdir, open as openFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { sortAndFilter } from './memory-task-repository.js';

const SCHEMA_VERSION = 1;

async function writeAtomic(file, data) {
  const tmp = `${file}.${process.pid}.${randomUUID()}.tmp`;
  try {
    const handle = await openFile(tmp, 'wx');
    try {
      await handle.writeFile(data);
      await handle.sync(); // força o conteúdo para o disco antes do rename
    } finally {
      await handle.close();
    }
    await rename(tmp, file);
  } catch (error) {
    await rm(tmp, { force: true });
    throw error;
  }
}

export class JsonFileTaskRepository {
  #file;
  #tasks;
  #queue = Promise.resolve();
  #lastError = null;

  constructor(file, tasks) {
    this.#file = file;
    this.#tasks = tasks;
  }

  /** Abre (ou cria) o arquivo de dados. */
  static async open(file) {
    await mkdir(path.dirname(file), { recursive: true });
    let tasks = new Map();
    try {
      const document = JSON.parse(await readFile(file, 'utf8'));
      if (document.version !== SCHEMA_VERSION || !Array.isArray(document.tasks)) {
        throw new Error(`formato de dados não suportado em ${file} (versão ${document.version})`);
      }
      tasks = new Map(document.tasks.map((t) => [t.id, t]));
    } catch (error) {
      if (error.code !== 'ENOENT') throw new Error(`não foi possível carregar ${file}: ${error.message}`, { cause: error });
    }
    const repository = new JsonFileTaskRepository(file, tasks);
    if (tasks.size === 0) await repository.#persist(tasks); // cria o arquivo vazio
    return repository;
  }

  #persist(tasks) {
    const document = { version: SCHEMA_VERSION, updatedAt: new Date().toISOString(), tasks: [...tasks.values()] };
    return writeAtomic(this.#file, `${JSON.stringify(document, null, 2)}\n`);
  }

  /** Enfileira uma mutação: aplica em uma CÓPIA, grava e só então publica. */
  #mutate(fn) {
    const run = this.#queue.then(async () => {
      const draft = new Map(this.#tasks);
      const result = fn(draft);
      try {
        await this.#persist(draft);
        this.#lastError = null;
      } catch (error) {
        this.#lastError = error;
        throw error; // a memória não é alterada: continua igual ao disco
      }
      this.#tasks = draft;
      return result;
    });
    this.#queue = run.catch(() => {}); // uma falha não trava as próximas
    return run;
  }

  async list({ offset = 0, limit = 20, ...filters } = {}) {
    const filtered = sortAndFilter([...this.#tasks.values()], filters);
    return { items: filtered.slice(offset, offset + limit).map((t) => ({ ...t })), total: filtered.length };
  }

  async findById(id) {
    const task = this.#tasks.get(id);
    return task ? { ...task } : null;
  }

  insert(task) {
    return this.#mutate((draft) => {
      const record = { ...task, id: task.id ?? randomUUID() };
      draft.set(record.id, record);
      return { ...record };
    });
  }

  replace(task) {
    return this.#mutate((draft) => {
      if (!draft.has(task.id)) return null;
      draft.set(task.id, { ...task });
      return { ...task };
    });
  }

  delete(id) {
    return this.#mutate((draft) => draft.delete(id));
  }

  async health() {
    return { ok: this.#lastError === null, type: 'json-file', records: this.#tasks.size, ...(this.#lastError && { error: this.#lastError.code ?? 'WRITE_FAILED' }) };
  }

  /** Aguarda as gravações pendentes (use no desligamento gracioso). */
  async close() {
    await this.#queue;
  }
}
