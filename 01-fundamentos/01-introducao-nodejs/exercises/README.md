# Exercícios — Introdução ao Node.js

> Tente resolver antes de abrir as [soluções](solutions/). Cada arquivo de exercício já contém testes automáticos no final: implemente as funções e execute o arquivo.

| Nível | Exercício | Tema |
|---|---|---|
| 1 — Fundamentos | [exercise-01.js](exercise-01.js) | Relatório do runtime a partir de `process` |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Prever a ordem de execução de filas assíncronas |
| 4 — Desafio real | (sem solução oficial) | Ver abaixo |

```bash
node exercises/exercise-01.js           # sua implementação
node exercises/solutions/solution-01.js # solução de referência
```

## Nível 2 — Aplicação prática (sem arquivo)

Rode `node examples/03-exemplo-avancado.js` com `UV_THREADPOOL_SIZE=1` e depois com `UV_THREADPOOL_SIZE=8`. Anote os tempos do cenário de I/O e explique a diferença (ou a ausência dela) em [notes.md](../notes.md).

## Nível 4 — Desafio de aplicação real

Crie um script `health.js` que imprima, a cada segundo, durante 10 segundos: uso de memória (`process.memoryUsage()`), atraso do event loop (`monitorEventLoopDelay`) e tempo de atividade (`process.uptime()`). Depois, injete um bloqueio de 500 ms no quinto segundo e observe o efeito. Esse é o princípio de ferramentas de observabilidade como métricas Prometheus de `eventloop_lag`.
