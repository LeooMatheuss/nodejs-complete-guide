# Exercícios — Módulo http

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | Roteador mínimo com parâmetros (`/users/:id`) |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Cliente HTTP com timeout e retry apenas para erros transitórios |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Use `curl -i` contra o [exemplo 01](../examples/01-exemplo-basico.js) em modo `--serve` e identifique: linha de status, cada cabeçalho e o corpo. Por que `content-length` difere do número de caracteres em `/products`?

## Nível 4 — Desafio de aplicação real

Implemente um **proxy reverso** simples: `/api/*` é encaminhado (com streaming de corpo, sem bufferizar) para um servidor de backend em outra porta, adicionando `x-forwarded-for` e removendo cabeçalhos *hop-by-hop* (`connection`, `keep-alive`, `transfer-encoding`...).
