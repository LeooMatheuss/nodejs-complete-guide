/**
 * Solução 01 — readJsonBody reutilizável
 */
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';

const httpError = (status, message) => Object.assign(new Error(message), { status });

export async function readJsonBody(req, { limit = 1e6 } = {}) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length; // Buffer.length = bytes
    if (size > limit) throw httpError(413, `corpo excede ${limit} bytes`);
    chunks.push(chunk);
  }
  if (size === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw httpError(400, 'JSON inválido');
  }
}

const fromText = (text) => Readable.from([Buffer.from(text.slice(0, 3)), Buffer.from(text.slice(3))]);
assert.deepEqual(await readJsonBody(fromText('{"ok":true}')), { ok: true });
assert.deepEqual(await readJsonBody(Readable.from([])), {});
await assert.rejects(readJsonBody(fromText('{ruim')), { status: 400 });
await assert.rejects(readJsonBody(fromText('"çççççç"'), { limit: 10 }), { status: 413 });
console.log('✔ solução 01');
