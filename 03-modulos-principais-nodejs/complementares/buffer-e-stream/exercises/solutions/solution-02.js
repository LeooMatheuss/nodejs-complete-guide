/**
 * Solução 02 — Agregação de NDJSON em streaming
 *
 * readline.createInterface cuida das linhas cortadas entre chunks e expõe um
 * async iterator. Só guardamos o Map de totais — memória proporcional ao
 * número de grupos, não ao tamanho do arquivo.
 */
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { createInterface } from 'node:readline';

export async function aggregateNdjson(readable, { groupBy, sumField }) {
  const totals = new Map();
  const rl = createInterface({ input: readable, crlfDelay: Infinity });
  let lineNumber = 0;
  try {
    for await (const line of rl) {
      lineNumber++;
      if (!line.trim()) continue;
      let record;
      try {
        record = JSON.parse(line);
      } catch (cause) {
        throw new Error(`JSON inválido na linha ${lineNumber}`, { cause });
      }
      const key = record[groupBy];
      totals.set(key, (totals.get(key) ?? 0) + Number(record[sumField] ?? 0));
    }
  } finally {
    rl.close();
  }
  return totals;
}

const lines = Array.from({ length: 5000 }, (_, i) => JSON.stringify({ region: ['N', 'S', 'L'][i % 3], total: i % 10 }));
const text = `${lines.join('\n')}\n\n`;
const chunks = text.match(/[\s\S]{1,37}/g);
const result = await aggregateNdjson(Readable.from(chunks), { groupBy: 'region', sumField: 'total' });
const expected = new Map();
for (const l of lines) {
  const o = JSON.parse(l);
  expected.set(o.region, (expected.get(o.region) ?? 0) + o.total);
}
assert.deepEqual(result, expected);
await assert.rejects(aggregateNdjson(Readable.from(['{"region":"N","total":1}\n{quebrado\n']), { groupBy: 'region', sumField: 'total' }), /linha 2/);
console.log('✔ solução 02', result);
