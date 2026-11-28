# Exercícios — Módulo events

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `waitForAll(emitter, names, { timeoutMs })` |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Adaptador `EventEmitter` → `EventTarget` |

Soluções: [solutions/](solutions/).

## Nível 4 — Desafio de aplicação real

Crie um utilitário de testes `trackListeners(emitter)` que, ao final de um teste, informa quais eventos ganharam listeners e não os removeram (comparando `eventNames()`/`listenerCount` antes e depois). Use-o para provar que um servidor HTTP do Módulo 02 não vaza listeners por requisição.
