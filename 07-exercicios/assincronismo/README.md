# Integrador — Assincronismo

**Exercício:** [exercise-01.js](exercise-01.js) · **Solução:** [solutions/solution-01.js](solutions/solution-01.js)

Construir uma **fila de jobs** em memória com limite de concorrência, retry com *backoff*, timeout por tentativa (via `AbortSignal`) e eventos de ciclo de vida (`job:start`, `job:retry`, `job:done`, `job:failed`, `idle`) — o núcleo de bibliotecas como BullMQ e p-queue.

Aulas relacionadas: [Promises](../../02-arquitetura-assincrona-event-driven/02-promises/README.md) · [async/await](../../02-arquitetura-assincrona-event-driven/03-async-await/README.md) · [EventEmitter](../../02-arquitetura-assincrona-event-driven/04-event-emitter/README.md) · [Event Loop](../../02-arquitetura-assincrona-event-driven/06-event-loop-concorrencia/README.md)
