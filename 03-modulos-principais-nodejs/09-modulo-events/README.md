# 09 — Módulo `events` (referência)

> Referência das APIs do módulo `node:events` além do básico: `errorMonitor`, `captureRejections`, `getEventListeners`, `setMaxListeners`, `EventTarget`/`CustomEvent`, `events.on` com `close` e `addAbortListener`. Os conceitos de arquitetura orientada a eventos estão em [02 › EventEmitter](../../02-arquitetura-assincrona-event-driven/04-event-emitter/README.md).

[⬅ Aula anterior](../08-modulo-path/README.md) · [Módulo 03](../README.md) · [Próxima aula ➡](../10-modulo-util/README.md)

## Objetivos de aprendizagem

- Consultar a API completa de `EventEmitter` e as funções utilitárias do módulo.
- Observar erros sem "consumi-los" com `events.errorMonitor`.
- Inspecionar listeners com `eventNames`, `listenerCount`, `rawListeners` e `getEventListeners`.
- Usar `EventTarget` e `CustomEvent` (API padrão da web, também no Node).
- Escolher entre `EventEmitter` e `EventTarget`.

## Pré-requisitos

- [EventEmitter e arquitetura orientada a eventos](../../02-arquitetura-assincrona-event-driven/04-event-emitter/README.md).

## Introdução conceitual

**Finalidade:** o módulo `node:events` fornece a classe `EventEmitter` — herdada por `http.Server`, `net.Socket`, streams, `child_process.ChildProcess`, `worker_threads.Worker` e `process` — e funções para integrar eventos com Promises, async iterators e `AbortSignal`.

O Node também implementa **`EventTarget`**, a interface de eventos dos navegadores (usada por `AbortSignal`, `MessagePort`, `BroadcastChannel`). Código que precisa rodar em ambos os ambientes pode preferi-la.

## Como funciona

### Referência rápida

| API | Descrição |
|---|---|
| `emitter.on/once/off/prependListener/prependOnceListener` | Gerenciar listeners |
| `emitter.emit(name, ...args)` | Disparar (síncrono) |
| `emitter.eventNames()` | Eventos com listeners |
| `emitter.listenerCount(name[, listener])` | Contagem |
| `emitter.listeners(name)` / `rawListeners(name)` | Cópia dos listeners (raw inclui os *wrappers* de `once`) |
| `emitter.setMaxListeners(n)` / `events.defaultMaxListeners` | Limite do aviso de vazamento |
| `events.errorMonitor` | Símbolo: escuta `error` **antes** dos listeners comuns, sem tratá-lo |
| `new EventEmitter({ captureRejections: true })` | Rejeições de listeners async → `'error'` (ou `[Symbol.for('nodejs.rejection')]`) |
| `events.once(emitter, name, { signal })` | Promise da próxima emissão |
| `events.on(emitter, name, { signal, close })` | Async iterator; `close` lista eventos que encerram a iteração (opção adicionada nas versões 22.0/20.13) |
| `events.getEventListeners(emitterOrTarget, name)` | Funciona também com `EventTarget` |
| `events.setMaxListeners(n, ...targets)` | Também para `EventTarget`/`AbortSignal` |
| `events.addAbortListener(signal, fn)` | Escuta `abort` com segurança (v20.5+) |
| `EventTarget`, `Event`, `CustomEvent` | API padrão da web (`CustomEvent` global e estável a partir do v22) |

### EventEmitter × EventTarget

| | `EventEmitter` | `EventTarget` |
|---|---|---|
| Origem | Node.js | Padrão DOM/WHATWG |
| Registrar | `on(name, fn)` | `addEventListener(type, fn, { once, signal })` |
| Disparar | `emit(name, ...args)` (vários argumentos) | `dispatchEvent(new Event(type))` (um objeto evento) |
| Evento `error` especial | Sim (lança sem listener) | Não |
| Remoção por `signal` | Via utilitários | Nativa (`{ signal }`) |
| Ordem/hierarquia | Plana | Plana no Node (sem *bubbling* de DOM) |

## Sintaxe e principais características

```js
import { EventEmitter, errorMonitor, getEventListeners } from 'node:events';

const source = new EventEmitter();
source.on(errorMonitor, (err) => metrics.increment('errors')); // observa
source.on('error', (err) => logger.error(err));                // trata

const target = new EventTarget();
target.addEventListener('ping', (e) => console.log(e.detail), { once: true });
target.dispatchEvent(new CustomEvent('ping', { detail: { at: Date.now() } }));
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Inspeção de listeners: `eventNames`, `listeners` × `rawListeners`, `prependOnceListener`. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | `errorMonitor` para métricas e `Symbol.for('nodejs.rejection')`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | `EventTarget` + `CustomEvent` + `{ signal }`; `events.on` com a opção `close` para consumir um job até `done`. |

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
for await (const [progress] of on(job, 'progress', { close: ['done'] })) { // 1
  bar.push(progress);                                                     // 2
}
console.log('job terminou');                                              // 3
```

1. `events.on` cria um async iterator para `progress`. A opção `close` diz: "quando o emissor emitir `done`, encerre a iteração normalmente" — sem precisar de `AbortController`.
2. Cada iteração recebe o **array de argumentos** do `emit`.
3. Após `done`, o `for await` termina e o código segue. Se o emissor emitir `error`, o iterator **rejeita**, e o erro é lançado dentro do laço.

## Casos de uso reais

- Métricas e logs de erros com `errorMonitor` sem interferir no tratamento.
- Bibliotecas isomórficas (navegador + Node) com `EventTarget`.
- Testes: verificar se um componente removeu seus listeners (`listenerCount`, `getEventListeners`).
- Consumidores de jobs/progresso com `for await` e `close`.

## Boas práticas

- `errorMonitor` **não** substitui o listener de `error`: sem um listener comum, o processo ainda encerra.
- Aumente `setMaxListeners` apenas quando houver justificativa (muitos consumidores legítimos), nunca para "calar o aviso".
- Prefira `{ signal }` para remoção de listeners em `EventTarget` e as utilidades `events.once/on` com `signal` para `EventEmitter`.
- Exponha nomes de eventos como constantes (`export const EVENTS = { DONE: 'done' }`) para evitar erros de digitação.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Achar que `errorMonitor` trata o erro | Processo encerra mesmo assim | Registrar também `on('error')` |
| Esperar vários argumentos em `EventTarget` | Só existe o objeto `Event` | Usar `CustomEvent` com `detail` |
| `events.on` sem `signal`/`close` | O laço `for await` nunca termina | Fornecer `close` ou `signal` |
| `listeners()` para comparar com o `once` original | Retorna as funções originais; `rawListeners` retorna os *wrappers* | Escolher a função adequada |

## Vantagens e limitações

**Vantagens:** API rica, integração com Promises/async iterators/AbortSignal, compatibilidade web via `EventTarget`.

**Limitações:** eventos são locais ao processo; `EventTarget` no Node não implementa propagação (*bubbling/capturing*) como no DOM.

## Comparação com alternativas

- **`EventEmitter`**: padrão no ecossistema Node; múltiplos argumentos; evento `error` especial.
- **`EventTarget`**: padrão web, portável; remoção por `signal` nativa.
- **Bibliotecas (mitt, eventemitter3)**: menores ou mais rápidas, mas sem integração com as utilidades nativas.

## Resumo

- `node:events` = `EventEmitter` + utilidades (`once`, `on`, `errorMonitor`, `getEventListeners`, `addAbortListener`).
- `EventTarget`/`CustomEvent` trazem a API da web ao Node.
- Use as ferramentas de inspeção para evitar vazamentos.

## Checklist de aprendizagem

- [ ] Sei a diferença entre `listeners` e `rawListeners`.
- [ ] Usei `errorMonitor` junto de um listener de `error`.
- [ ] Converti um emissor simples para `EventTarget` + `CustomEvent`.
- [ ] Consumi eventos com `events.on` + `close`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Events — documentação da API](https://nodejs.org/api/events.html)
- [`events.errorMonitor`](https://nodejs.org/api/events.html#eventserrormonitor)
- [`EventTarget` and `Event` API](https://nodejs.org/api/events.html#eventtarget-and-event-api)
- [MDN — EventTarget](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget)
