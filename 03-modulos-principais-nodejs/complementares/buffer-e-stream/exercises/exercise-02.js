/**
 * Exercício 02 — Agregação de NDJSON em streaming   Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `aggregateNdjson(readable, { groupBy, sumField })` que
 *   lê um stream de NDJSON (um objeto JSON por linha) e devolve um Map
 *   groupBy → soma de sumField, processando linha a linha.
 *
 * Objetivo: Processar dados maiores que a memória com pipeline/async iteration.
 *
 * Requisitos:
 *   - Linhas podem chegar quebradas entre chunks (o teste corta no meio).
 *   - Ignorar linhas vazias.
 *   - Linha com JSON inválido → rejeitar com erro contendo o número da linha.
 *   - Não acumular o conteúdo inteiro em memória (sem concatenar tudo).
 *
 * Restrições:
 *   - Use node:readline OU um Transform próprio. Sem bibliotecas.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: memória constante, tratamento de erro com contexto.
 */
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';

export async function aggregateNdjson(readable, { groupBy, sumField }) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const lines = Array.from({ length: 5000 }, (_, i) => JSON.stringify({ region: ['N', 'S', 'L'][i % 3], total: i % 10 }));
const text = `${lines.join('\n')}\n\n`;
const chunks = text.match(/[\s\S]{1,37}/g); // pedaços de 37 chars cortam linhas no meio
const result = await aggregateNdjson(Readable.from(chunks), { groupBy: 'region', sumField: 'total' });
const expected = new Map();
for (const l of lines) {
  const o = JSON.parse(l);
  expected.set(o.region, (expected.get(o.region) ?? 0) + o.total);
}
assert.deepEqual(result, expected);
await assert.rejects(aggregateNdjson(Readable.from(['{"region":"N","total":1}\n{quebrado\n']), { groupBy: 'region', sumField: 'total' }), /linha 2/);
console.log('✔ exercício 02 concluído', result);
