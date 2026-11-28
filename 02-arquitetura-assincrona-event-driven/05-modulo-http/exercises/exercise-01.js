/**
 * Exercício 01 — readJsonBody reutilizável          Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente `readJsonBody(req, { limit = 1e6 } = {})` que lê o
 *   corpo de uma requisição (Readable) e devolve o objeto JSON.
 *
 * Objetivo: Ler streams com segurança (limite) e mapear falhas para HTTP.
 *
 * Requisitos:
 *   - Corpo vazio → devolver {} .
 *   - Acima de `limit` bytes → erro com `status = 413`.
 *   - JSON inválido → erro com `status = 400`.
 *   - Funcionar com qualquer async iterable de Buffers (o teste usa um
 *     Readable.from, sem servidor).
 *
 * Restrições:
 *   - Sem bibliotecas (body-parser, raw-body...).
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: limite contado em bytes (não caracteres), erros com status.
 */
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';

export async function readJsonBody(req, { limit = 1e6 } = {}) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const fromText = (text) => Readable.from([Buffer.from(text.slice(0, 3)), Buffer.from(text.slice(3))]);
assert.deepEqual(await readJsonBody(fromText('{"ok":true}')), { ok: true });
assert.deepEqual(await readJsonBody(Readable.from([])), {});
await assert.rejects(readJsonBody(fromText('{ruim')), { status: 400 });
// "ç" ocupa 2 bytes em UTF-8: 6 caracteres = 12 bytes > limite de 10.
await assert.rejects(readJsonBody(fromText('"çççççç"'), { limit: 10 }), { status: 413 });
console.log('✔ exercício 01 concluído');
