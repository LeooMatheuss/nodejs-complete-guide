# Exercícios — Async/Await

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | Refatorar um fluxo sequencial para paralelo, mantendo dependências |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `mapWithConcurrency` com limite e cancelamento |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Reescreva o exemplo [01 de Promises](../../02-promises/examples/01-exemplo-basico.js) usando apenas `async/await` e `try/catch`.

## Nível 4 — Desafio de aplicação real

Crie um "downloader" que recebe uma lista de URLs, baixa no máximo 3 por vez com `fetch`, aplica timeout de 5s por requisição, refaz até 2 vezes erros 5xx e grava um relatório `{ url, status, bytes, ms }`. O processo deve ser cancelável com Ctrl+C (`process.on('SIGINT')` → `controller.abort()`).
