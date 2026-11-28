# Exercícios — Templates

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `escapeHtml` e `safeUrl` (contexto de atributo `href`) |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `renderTable(columns, rows)` — tabela HTML segura com formatação por coluna |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

No [exemplo 01](../examples/01-exemplo-basico.js), troque `{{{ bio }}}` por `{{ bio }}` e compare a saída. Depois explique por que `escapeHtml` não basta para `<a href="{{ site }}">` quando `site` é `javascript:alert(1)`.

## Nível 4 — Desafio de aplicação real

Reescreva o exemplo 02 com um engine real (EJS ou Eta), mantendo layout e partials. Adicione proteção CSRF ao formulário do exemplo 03 (token por sessão em campo oculto, validado no POST) e um cabeçalho `Content-Security-Policy` que bloqueie scripts inline.
