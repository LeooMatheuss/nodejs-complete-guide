# Módulo 02 — Arquitetura Assíncrona e Event-Driven

> Como o Node.js lida com operações que levam tempo sem bloquear: callbacks, Promises, async/await, eventos, o servidor HTTP como sistema orientado a eventos, e o Event Loop em profundidade (microtasks, macrotasks, concorrência e paralelismo).

[⬅ Módulo anterior](../01-fundamentos/README.md) · [Início](../README.md) · [Próximo módulo ➡](../03-modulos-principais-nodejs/README.md)

## Aulas

| # | Aula | Principais temas |
|---|---|---|
| 01 | [Callbacks](01-callbacks/README.md) | Síncrono × assíncrono, error-first, callback hell, Zalgo, concorrência limitada, `promisify` |
| 02 | [Promises](02-promises/README.md) | Estados, encadeamento, `catch`/`finally`, `all`, `allSettled`, `race`, `any`, `withResolvers`, rejeições não tratadas |
| 03 | [Async/Await](03-async-await/README.md) | Tratamento de exceções, sequencial × paralelo, `AbortController`, `for await` |
| 04 | [EventEmitter](04-event-emitter/README.md) | `on`/`once`/`off`, `emit` síncrono, evento `error`, eventos de domínio, `events.on`/`once`, vazamentos |
| 05 | [HTTP orientado a eventos](05-modulo-http/README.md) | Servidor como EventEmitter, `req`/`res` como streams, concorrência real, cancelamento |
| 06 | [Event Loop em profundidade](06-event-loop-concorrencia/README.md) | Fases, microtasks × macrotasks, starvation, concorrência × paralelismo, chunking |

> A aula 06 foi **adicionada** à estrutura inicial para cobrir "Event Loop em profundidade", "Microtasks e Macrotasks", "Concorrência e paralelismo" e "Controle de operações assíncronas" com o espaço que esses temas exigem.

## Mapa de conteúdos

| Tópico solicitado | Onde está |
|---|---|
| Callbacks, Callback Hell, Error-First Callback | [Aula 01](01-callbacks/README.md) |
| Promises, estados, chaining | [Aula 02](02-promises/README.md) |
| `Promise.all`, `allSettled`, `race`, `any` | [Aula 02](02-promises/README.md#como-funciona) |
| Async/Await e exceções assíncronas | [Aula 03](03-async-await/README.md) |
| EventEmitter | [Aula 04](04-event-emitter/README.md) (referência da API em [03.09](../03-modulos-principais-nodejs/09-modulo-events/README.md)) |
| Event Loop em profundidade, microtasks e macrotasks | [Aula 06](06-event-loop-concorrencia/README.md) |
| Concorrência e paralelismo | [Aula 06](06-event-loop-concorrencia/README.md#como-funciona) e [Worker Threads](../03-modulos-principais-nodejs/complementares/child-process-e-worker-threads/README.md) |
| Controle de operações assíncronas | `mapLimit` ([Aula 01](01-callbacks/examples/03-exemplo-avancado.js)), `mapWithConcurrency` ([exercício 03.02](03-async-await/exercises/exercise-02.js)), retry/timeout/cancelamento ([Aula 03](03-async-await/README.md)), fila de jobs ([integrador](../07-exercicios/assincronismo/README.md)) |

## Pré-requisitos

[Módulo 01](../01-fundamentos/README.md).
