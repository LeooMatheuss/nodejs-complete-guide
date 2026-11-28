# Exercícios — Middlewares

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | Middleware de API key (com `timingSafeEqual`) + tratador de erros padronizado |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Rate limiter *token bucket* com relógio injetável |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Reordene mentalmente este pipeline e explique o que quebra em cada caso: `app.use(errorHandler)` antes das rotas; `express.json()` depois das rotas; `rateLimit` depois de `authenticate`; `cors` depois das rotas.

## Nível 4 — Desafio de aplicação real

Substitua as implementações didáticas do exemplo 03 por `helmet`, `cors` e `express-rate-limit` em um branch separado. Compare os cabeçalhos gerados (`curl -i`) com os da implementação própria e documente as diferenças. Em seguida, configure o rate limit com um store Redis e teste com duas instâncias da API atrás de um proxy.
