# Exercícios — os e process

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `getHealth()` para um endpoint de saúde |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `createShutdownManager()` com hooks ordenados e prazo |

Soluções: [solutions/](solutions/).

## Nível 4 — Desafio de aplicação real

Crie um *watchdog* que roda um script filho (`child_process.fork`), monitora a memória dele via IPC a cada segundo e o reinicia (com *backoff*) se passar de um limite ou se ele morrer com código ≠ 0. Registre cada reinício com data, motivo e código de saída.
