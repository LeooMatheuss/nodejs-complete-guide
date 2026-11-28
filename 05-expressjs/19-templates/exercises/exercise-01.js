/**
 * Exercício 01 — Escape por contexto                Nível 2 (aplicação prática)
 *
 * Enunciado: Implemente:
 *   - escapeHtml(value): escapa & < > " ' (nesta ordem correta); null/undefined → ''.
 *   - safeUrl(value, fallback = '#'): devolve a URL somente se for http(s)
 *     absoluta, mailto:, ou relativa ("/caminho", "./x", "../x", "?q", "#id");
 *     qualquer outro esquema (javascript:, data:, vbscript:...) → fallback.
 *     O resultado já deve sair escapado para uso em atributo.
 *
 * Objetivo: Entender que cada contexto de saída exige uma defesa específica.
 *
 * Requisitos:
 *   - Esquemas com maiúsculas/espaços/tabs ("  JaVaScRiPt:...", "java\tscript:")
 *     também devem ser bloqueados.
 *
 * Restrições:
 *   - Sem bibliotecas.
 *
 * Resultado esperado: os testes passam.
 *
 * Critérios de avaliação: nenhum vetor dos testes passa.
 */
import assert from 'node:assert/strict';

export function escapeHtml(value) {
  // TODO
  throw new Error('Não implementado');
}

export function safeUrl(value, fallback = '#') {
  // TODO
  throw new Error('Não implementado');
}

// ——— Testes (não altere) ———
assert.equal(escapeHtml('<a href="x">Tom & Jerry\'s</a>'), '&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;');
assert.equal(escapeHtml('&lt;'), '&amp;lt;');
assert.equal(escapeHtml(null), '');
assert.equal(escapeHtml(42), '42');
assert.equal(safeUrl('https://nodejs.org/docs?a=1&b=2'), 'https://nodejs.org/docs?a=1&amp;b=2');
assert.equal(safeUrl('/produtos/1'), '/produtos/1');
assert.equal(safeUrl('mailto:contato@exemplo.com'), 'mailto:contato@exemplo.com');
assert.equal(safeUrl('#topo'), '#topo');
for (const evil of ['javascript:alert(1)', '  JaVaScRiPt:alert(1)', 'java\tscript:alert(1)', 'data:text/html,<script>x</script>', 'vbscript:msgbox', '//evil.example/x']) {
  assert.equal(safeUrl(evil), '#', evil);
}
console.log('✔ exercício 01 concluído');
