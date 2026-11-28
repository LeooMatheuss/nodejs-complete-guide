# Exercícios — HTTP orientado a eventos

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `readJsonBody(req, { limit })` reutilizável |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Contador de requisições em andamento e desligamento gracioso |

Soluções: [solutions/](solutions/).

## Nível 4 — Desafio de aplicação real

Implemente um endpoint `/stream` que envia **Server-Sent Events** (`content-type: text/event-stream`), um evento por segundo com a hora atual, e que para o timer quando o cliente desconecta. Teste com `curl -N` e verifique (com `server.getConnections`) que não ficam conexões nem timers vazando.
