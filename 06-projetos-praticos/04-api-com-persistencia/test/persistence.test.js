// Testes específicos da persistência em arquivo.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm, readdir, chmod } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { JsonFileTaskRepository } from '../src/repositories/json-file-task-repository.js';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';

async function withTempDir(fn) {
  const dir = await mkdtemp(path.join(tmpdir(), 'tasks-repo-'));
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const task = (title) => ({ title, description: null, status: 'todo', dueDate: null, completedAt: null, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' });

describe('JsonFileTaskRepository', () => {
  test('cria o arquivo com versão de esquema', () =>
    withTempDir(async (dir) => {
      const file = path.join(dir, 'nested', 'tasks.json');
      await JsonFileTaskRepository.open(file);
      const document = JSON.parse(await readFile(file, 'utf8'));
      assert.equal(document.version, 1);
      assert.deepEqual(document.tasks, []);
    }));

  test('dados sobrevivem a uma nova abertura (reinício do processo)', () =>
    withTempDir(async (dir) => {
      const file = path.join(dir, 'tasks.json');
      const first = await JsonFileTaskRepository.open(file);
      const created = await first.insert(task('Persistir em disco'));
      await first.replace({ ...created, status: 'done' });
      await first.close();

      const second = await JsonFileTaskRepository.open(file);
      const loaded = await second.findById(created.id);
      assert.equal(loaded.title, 'Persistir em disco');
      assert.equal(loaded.status, 'done');
    }));

  test('100 inserções concorrentes não perdem registros e não deixam temporários', () =>
    withTempDir(async (dir) => {
      const file = path.join(dir, 'tasks.json');
      const repo = await JsonFileTaskRepository.open(file);
      await Promise.all(Array.from({ length: 100 }, (_, i) => repo.insert(task(`Tarefa ${i}`))));
      const reopened = await JsonFileTaskRepository.open(file);
      assert.equal((await reopened.list({ limit: 1000 })).total, 100);
      assert.deepEqual((await readdir(dir)).filter((f) => f.endsWith('.tmp')), []);
    }));

  test('arquivo corrompido ou de versão desconhecida falha com mensagem clara', () =>
    withTempDir(async (dir) => {
      const broken = path.join(dir, 'broken.json');
      await writeFile(broken, '{ isto não é json');
      await assert.rejects(JsonFileTaskRepository.open(broken), /não foi possível carregar/);
      const future = path.join(dir, 'future.json');
      await writeFile(future, JSON.stringify({ version: 99, tasks: [] }));
      await assert.rejects(JsonFileTaskRepository.open(future), /não suportado/);
    }));

  test('falha de gravação não altera os dados em memória e aparece no health', { skip: process.platform === 'win32' || process.getuid?.() === 0 }, () =>
    withTempDir(async (dir) => {
      const file = path.join(dir, 'tasks.json');
      const repo = await JsonFileTaskRepository.open(file);
      await repo.insert(task('Antes da falha'));
      await chmod(dir, 0o500); // diretório somente leitura: o temporário não pode ser criado
      try {
        await assert.rejects(repo.insert(task('Não deve aparecer')));
        assert.equal((await repo.list()).total, 1);
        assert.equal((await repo.health()).ok, false);
      } finally {
        await chmod(dir, 0o700);
      }
      await repo.insert(task('Depois da recuperação'));
      assert.equal((await repo.health()).ok, true);
    }));
});

test('API completa usando o repositório em arquivo', () =>
  withTempDir(async (dir) => {
    const file = path.join(dir, 'tasks.json');
    const config = loadConfig({ API_KEYS: 'k', DATA_FILE: file, RATE_LIMIT_PER_MINUTE: '1000' });
    const start = async () => {
      const repository = await JsonFileTaskRepository.open(config.dataFile);
      const server = createApp({ config, repository, logger: {} }).listen(0, '127.0.0.1');
      await new Promise((r) => server.once('listening', r));
      return { server, repository, base: `http://127.0.0.1:${server.address().port}/api/v1/tasks` };
    };
    const stop = async ({ server, repository }) => {
      server.close();
      server.closeAllConnections();
      await repository.close();
    };

    const first = await start();
    const res = await fetch(first.base, { method: 'POST', headers: { authorization: 'Bearer k', 'content-type': 'application/json' }, body: JSON.stringify({ title: 'Sobreviver ao restart' }) });
    const { id } = await res.json();
    await stop(first);

    const second = await start(); // "reinício" da aplicação
    const fetched = await fetch(`${second.base}/${id}`);
    assert.equal(fetched.status, 200);
    assert.equal((await fetched.json()).title, 'Sobreviver ao restart');
    const health = await (await fetch(second.base.replace('/api/v1/tasks', '/health'))).json();
    assert.equal(health.storage.type, 'json-file');
    await stop(second);
  }));
