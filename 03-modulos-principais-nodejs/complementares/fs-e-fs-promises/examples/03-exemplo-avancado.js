/**
 * Exemplo 03 (avançado) — Escrita atômica, FileHandle e um repositório JSON
 * seguro contra gravações concorrentes.
 */
import { writeFile, rename, rm, readFile, open, mkdtemp } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function writeFileAtomic(file, data) {
  const tmp = `${file}.${process.pid}.${randomUUID()}.tmp`;
  try {
    await writeFile(tmp, data, { flag: 'wx' });
    await rename(tmp, file);
  } catch (error) {
    await rm(tmp, { force: true });
    throw error;
  }
}

/**
 * Repositório JSON com fila de gravação: operações concorrentes são
 * serializadas (cada uma espera a anterior), evitando "lost updates".
 */
export class JsonStore {
  #file;
  #queue = Promise.resolve();
  constructor(file) {
    this.#file = file;
  }
  async read() {
    try {
      return JSON.parse(await readFile(this.#file, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  }
  /** Aplica `mutate(dados)` de forma exclusiva e grava atomicamente. */
  update(mutate) {
    const run = this.#queue.then(async () => {
      const data = await this.read();
      const next = await mutate(data);
      await writeFileAtomic(this.#file, JSON.stringify(next, null, 2));
      return next;
    });
    this.#queue = run.catch(() => {}); // uma falha não trava a fila
    return run;
  }
}

const dir = await mkdtemp(path.join(tmpdir(), 'fs-avancado-'));
try {
  // 1) 50 incrementos concorrentes: sem a fila, vários se perderiam.
  const store = new JsonStore(path.join(dir, 'counter.json'));
  await Promise.all(Array.from({ length: 50 }, () => store.update(async ([n = 0]) => [n + 1])));
  console.log('1) contador após 50 updates concorrentes:', (await store.read())[0]);

  // 2) FileHandle: ler um arquivo grande em blocos de tamanho fixo.
  const big = path.join(dir, 'big.txt');
  await writeFile(big, 'x'.repeat(100_000));
  const handle = await open(big, 'r');
  try {
    const buffer = Buffer.alloc(16 * 1024);
    let total = 0;
    let reads = 0;
    for (;;) {
      const { bytesRead } = await handle.read(buffer, 0, buffer.length, null);
      if (bytesRead === 0) break;
      total += bytesRead;
      reads++;
    }
    console.log(`2) FileHandle: ${total} bytes lidos em ${reads} blocos de até 16 KiB`);
  } finally {
    await handle.close(); // sempre fechar
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
