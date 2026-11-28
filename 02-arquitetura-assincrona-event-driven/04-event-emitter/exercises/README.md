# Exercícios — EventEmitter

| Nível | Exercício | Tema |
|---|---|---|
| 1/2 — Fundamentos e aplicação | [exercise-01.js](exercise-01.js) | `TypedEmitter` mínimo: `on`, `once`, `off`, `emit`, `error` |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Barramento com curingas (`order:*`) e histórico |

Soluções: [solutions/](solutions/).

## Nível 4 — Desafio de aplicação real

Construa um *job runner* que emite `job:start`, `job:progress` (0–100), `job:done` e `job:failed`. Uma CLI deve escutar `job:progress` e desenhar uma barra de progresso no terminal (`process.stdout.write` com `\r`). Garanta que todos os listeners sejam removidos ao término, verificando com `listenerCount`.
