/**
 * Solução 01 — Escape por contexto
 *
 * safeUrl usa uma LISTA DE PERMISSÕES (o que é aceito), não uma lista de
 * bloqueios: novos esquemas perigosos ficam bloqueados automaticamente.
 * Também rejeitamos URLs "relativas ao protocolo" (//host), que levam a outro site.
 */
import assert from 'node:assert/strict';

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function safeUrl(value, fallback = '#') {
  // Remove espaços e caracteres de controle que navegadores ignoram.
  const url = String(value ?? '').replace(/[\u0000- \u007f]/g, '');
  const relative = /^(\/(?!\/)|\.{1,2}\/|\?|#)/.test(url);
  const allowedScheme = /^(https?:\/\/|mailto:)/i.test(url);
  return relative || allowedScheme ? escapeHtml(url) : fallback;
}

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
console.log('✔ solução 01');
