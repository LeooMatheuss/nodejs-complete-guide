/**
 * Solução 02 — Tabela HTML segura
 */
import assert from 'node:assert/strict';

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export function renderTable(columns, rows) {
  const head = `<thead><tr>${columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join('')}</tr></thead>`;
  const cell = (column, row) => {
    const value = row[column.key];
    if (value === null || value === undefined) return '<td></td>';
    return `<td>${escapeHtml(column.format ? column.format(value, row) : value)}</td>`;
  };
  const body = rows.length
    ? rows.map((row) => `<tr>${columns.map((c) => cell(c, row)).join('')}</tr>`).join('')
    : `<tr><td colspan="${columns.length}">Nenhum registro</td></tr>`;
  return `<table>${head}<tbody>${body}</tbody></table>`;
}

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
console.log('✔ solução 02');
