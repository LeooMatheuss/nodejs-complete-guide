# Exercícios — Event Loop e concorrência

| Nível | Exercício | Tema |
|---|---|---|
| 1/3 — Fundamentos e problemas | [exercise-01.cjs](exercise-01.cjs) | Prever a ordem de um cenário com todas as filas (CommonJS) |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `processInBatches` com orçamento de tempo por lote |

Soluções: [solutions/](solutions/).

## Nível 2 — Aplicação prática (sem arquivo)

Altere o tamanho do lote em [03-exemplo-avancado.js](../examples/03-exemplo-avancado.js) para 1.000, 50.000 e 250.000. Registre em [notes.md](../notes.md) o tempo total e o atraso máximo. Qual valor você escolheria para um servidor com SLA de 50 ms?

## Nível 4 — Desafio de aplicação real

Crie um middleware HTTP (sem framework) que mede o atraso do Event Loop e, se ele passar de 100 ms, responde `503 Service Unavailable` com `Retry-After` — a técnica de *load shedding* usada por pacotes como `under-pressure`. Teste com uma rota que bloqueia a CPU.
