/**
 * Exemplo 02 (intermediário) — pipeline: gzip + hash e CSV → NDJSON.
 */
import { createReadStream, createWriteStream } from 'node:fs';
import { writeFile, stat, readFile, mkdtemp, rm } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { Transform, PassThrough } from 'node:stream';
import { createGzip, createGunzip } from 'node:zlib';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import path from 'node:path';

class LineSplitter extends Transform {
  #rest = '';
  constructor() {
    super({ readableObjectMode: true }); // entra texto, sai uma linha por "chunk"
  }
  _transform(chunk, encoding, callback) {
    const lines = (this.#rest + chunk).split('\n');
    this.#rest = lines.pop();
    for (const line of lines) if (line.trim()) this.push(line);
    callback();
  }
  _flush(callback) {
    if (this.#rest.trim()) this.push(this.#rest);
    callback();
  }
}

/** Converte linhas CSV (com cabeçalho) em objetos JSON, uma linha por objeto (NDJSON). */
function csvToNdjson() {
  let headers = null;
  return new Transform({
    objectMode: true,
    transform(line, encoding, callback) {
      const cells = line.split(',').map((c) => c.trim());
      if (!headers) {
        headers = cells;
        return callback();
      }
      const record = Object.fromEntries(headers.map((h, i) => [h, cells[i]]));
      record.amount = Number(record.amount);
      callback(null, `${JSON.stringify(record)}\n`);
    },
  });
}

const dir = await mkdtemp(path.join(tmpdir(), 'streams-'));
try {
  // Gera um CSV de 20 mil linhas.
  const csv = path.join(dir, 'sales.csv');
  const rows = ['id,customer,amount', ...Array.from({ length: 20_000 }, (_, i) => `${i + 1},cliente-${i % 300},${(i % 97) + 0.5}`)];
  await writeFile(csv, rows.join('\n'));

  // 1) CSV → NDJSON.
  const ndjson = path.join(dir, 'sales.ndjson');
  const source = createReadStream(csv);
  source.setEncoding('utf8'); // evita cortar caracteres multibyte entre chunks
  await pipeline(source, new LineSplitter(), csvToNdjson(), createWriteStream(ndjson));
  const firstLine = (await readFile(ndjson, 'utf8')).split('\n')[0];
  console.log('1) CSV → NDJSON, 1ª linha:', firstLine);

  // 2) Comprimir e calcular o hash do arquivo original no mesmo passo.
  const gz = path.join(dir, 'sales.ndjson.gz');
  const hash = createHash('sha256');
  const tee = new PassThrough();
  tee.on('data', (chunk) => hash.update(chunk)); // "espia" os bytes que passam
  await pipeline(createReadStream(ndjson), tee, createGzip(), createWriteStream(gz));
  const [a, b] = await Promise.all([stat(ndjson), stat(gz)]);
  console.log(`2) gzip: ${(a.size / 1024).toFixed(0)} KiB → ${(b.size / 1024).toFixed(0)} KiB | sha256 ${hash.digest('hex').slice(0, 16)}…`);

  // 3) Erros propagam: arquivo inexistente faz o pipeline rejeitar e fechar tudo.
  await pipeline(createReadStream(path.join(dir, 'nao-existe.gz')), createGunzip(), createWriteStream(path.join(dir, 'x')))
    .catch((e) => console.log('3) pipeline rejeitou com', e.code, '— todos os streams foram destruídos'));

  // 4) Transform com gerador assíncrono: soma os valores por cliente.
  const totals = new Map();
  const ndSource = createReadStream(ndjson);
  ndSource.setEncoding('utf8');
  await pipeline(ndSource, new LineSplitter(), async function* (lines) {
    for await (const line of lines) {
      const { customer, amount } = JSON.parse(line);
      totals.set(customer, (totals.get(customer) ?? 0) + amount);
    }
  });
  console.log('4) clientes:', totals.size, '| total de cliente-0:', totals.get('cliente-0').toFixed(2));
} finally {
  await rm(dir, { recursive: true, force: true });
}
