/**
 * Exercício 02 — Tabela HTML segura                 Nível 3 (resolução de problemas)
 *
 * Enunciado: Implemente `renderTable(columns, rows)` que gera uma <table>:
 *   columns: [{ key, label, format? }] — format(value, row) devolve string
 *   rows: array de objetos
 *
 *   Saída exata (sem espaços extras entre tags):
 *   <table><thead><tr><th>Label</th>...</tr></thead><tbody><tr><td>v</td>...</tr>...</tbody></table>
 *   Sem linhas → <tbody><tr><td colspan="N">Nenhum registro</td></tr></tbody>
 *
 * Objetivo: Gerar HTML a partir de dados com escape em TODOS os pontos.
 *
 * Requisitos:
 *   - Escapar labels e valores (inclusive o retorno de format).
 *   - Valores null/undefined → célula vazia.
 *
 * Restrições:
 *   - Sem bibliotecas; pode reutilizar escapeHtml do exercício 01.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: HTML exato e nenhum dado sem escape.
 */
import assert from 'node:assert/strict';

export function renderTable(columns, rows) {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
const columns = [
  { key: 'name', label: 'Nome' },
  { key: 'price', label: 'Preço <R$>', format: (v) => v.toFixed(2).replace('.', ',') },
  { key: 'note', label: 'Obs.' },
];
assert.equal(
  renderTable(columns, [{ name: '<script>x</script>', price: 10.5, note: null }, { name: 'Café & Pão', price: 3 }]),
  '<table><thead><tr><th>Nome</th><th>Preço &lt;R$&gt;</th><th>Obs.</th></tr></thead><tbody>' +
    '<tr><td>&lt;script&gt;x&lt;/script&gt;</td><td>10,50</td><td></td></tr>' +
    '<tr><td>Café &amp; Pão</td><td>3,00</td><td></td></tr></tbody></table>',
);
assert.equal(
  renderTable(columns, []),
  '<table><thead><tr><th>Nome</th><th>Preço &lt;R$&gt;</th><th>Obs.</th></tr></thead><tbody><tr><td colspan="3">Nenhum registro</td></tr></tbody></table>',
);
const tricky = renderTable([{ key: 'x', label: 'X', format: () => '<img src=x onerror=alert(1)>' }], [{ x: 1 }]);
assert.ok(!tricky.includes('<img'), 'o retorno de format também precisa ser escapado');
console.log('✔ exercício 02 concluído');
