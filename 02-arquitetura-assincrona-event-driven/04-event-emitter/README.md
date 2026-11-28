# 04 — EventEmitter e arquitetura orientada a eventos

> O padrão *observer* no coração do Node.js: objetos que emitem eventos nomeados e funções (*listeners*) que reagem a eles. Base de `http.Server`, streams, `process` e muitas bibliotecas.

[⬅ Aula anterior](../03-async-await/README.md) · [Módulo 02](../README.md) · [Próxima aula ➡](../05-modulo-http/README.md)

## Objetivos de aprendizagem

- Criar emissores com `EventEmitter` e por herança (`class X extends EventEmitter`).
- Usar `on`, `once`, `off`, `prependListener` e `emit` corretamente.
- Entender que **`emit` é síncrono** e o que isso implica.
- Tratar o evento especial **`error`**.
- Diagnosticar **vazamentos de listeners** (`MaxListenersExceededWarning`).
- Consumir eventos como Promises/async iterators com `events.once` e `events.on`.

## Pré-requisitos

- [Callbacks](../01-callbacks/README.md) e [Promises](../02-promises/README.md).

## Introdução conceitual

Uma Promise representa **um** resultado. Muitos fenômenos, porém, acontecem **várias vezes ao longo do tempo**: requisições chegando a um servidor, pedaços de um arquivo sendo lidos, mensagens de um WebSocket, sinais do SO. Para isso o Node usa a **arquitetura orientada a eventos**: quem produz o fato **emite** um evento; quem se interessa **assina** (escuta) esse evento. Produtor e consumidor não precisam se conhecer — **baixo acoplamento**.

## Como funciona

Internamente, um `EventEmitter` mantém um mapa `nomeDoEvento → [listeners]`.

- `on(evento, fn)` adiciona `fn` ao fim da lista.
- `emit(evento, ...args)` percorre a lista **na ordem de registro** e chama cada listener **de forma síncrona**, com `this` apontando para o emissor (em funções comuns).
- `emit` retorna `true` se havia listeners.

### `emit` é síncrono

```js
emitter.on('x', () => console.log('listener'));
emitter.emit('x');
console.log('depois do emit');
// listener
// depois do emit
```

Consequências: um listener lento **bloqueia** o emissor e os demais listeners; uma exceção num listener **sobe** para quem chamou `emit`. Para trabalho pesado, o listener deve agendar a tarefa assíncrona.

### O evento `error`

Se um emissor emitir `'error'` **sem nenhum listener** para ele, o Node **lança** o erro — o que, sem tratamento, encerra o processo. Por isso: **todo emissor que pode falhar precisa de um listener de `error`.**

## Sintaxe e principais características

| Método | Função |
|---|---|
| `on(name, fn)` / `addListener` | Registra listener |
| `once(name, fn)` | Registra listener que se remove após a primeira chamada |
| `off(name, fn)` / `removeListener` | Remove um listener (precisa da **mesma referência** de função) |
| `prependListener(name, fn)` | Registra no **início** da lista |
| `emit(name, ...args)` | Dispara o evento |
| `listenerCount(name)` | Quantidade de listeners |
| `setMaxListeners(n)` | Ajusta o limite de aviso (padrão: 10 por evento) |
| `events.once(emitter, name, { signal })` | Promise da próxima emissão |
| `events.on(emitter, name, { signal })` | Async iterator de emissões |
| `new EventEmitter({ captureRejections: true })` | Encaminha rejeições de listeners `async` para `'error'` |

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | `on`, `once`, `off`, ordem de listeners e `emit` síncrono. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Classe de domínio (`OrderService`) que emite eventos; desacoplamento de e-mail, estoque e auditoria; evento `error`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | `events.on` como async iterator, `captureRejections`, `AbortSignal` e detecção de vazamento de listeners. |

## Explicação linha por linha

Trecho de `02-exemplo-intermediario.js`:

```js
class OrderService extends EventEmitter {          // 1
  place(order) {
    if (!order.items?.length) {
      this.emit('error', new Error('pedido vazio')); // 2
      return null;
    }
    const placed = { ...order, id: ++this.#seq, status: 'placed' };
    this.emit('order:placed', placed);               // 3
    return placed;                                   // 4
  }
}
```

1. Herdar de `EventEmitter` dá à classe `on`, `emit` etc. — é como `http.Server` e streams são construídos.
2. Falhas são reportadas pelo evento `error`. Quem usa a classe **deve** escutá-lo.
3. Convenção de nomes `dominio:acao` deixa claro o que aconteceu. Os listeners (e-mail, estoque, auditoria) rodam **agora**, sincronamente, antes do `return`.
4. O serviço não sabe quem está escutando: adicionar um novo efeito colateral (ex.: métricas) não exige mudar `OrderService` — princípio aberto/fechado.

## Casos de uso reais

- `http.Server` (`request`, `connection`, `close`), `net.Socket` (`data`, `end`), streams (`data`, `finish`, `error`).
- `process` (`exit`, `SIGINT`, `uncaughtException`, `warning`).
- Eventos de domínio em aplicações (pedido criado → enviar e-mail, atualizar estoque).
- Barramentos de eventos internos e sistemas de plugins.

## Boas práticas

- **Sempre** registre um listener de `error`.
- Remova listeners quando o consumidor deixar de existir (ou use `{ signal }` para remoção automática).
- Mantenha listeners rápidos; delegue trabalho pesado para operações assíncronas.
- Documente os eventos emitidos e seus argumentos (são parte da API pública).
- Para eventos de domínio que precisam de garantia de entrega ou outros processos, use uma fila/mensageria real (RabbitMQ, Kafka, Redis Streams) — `EventEmitter` é **em memória** e **local ao processo**.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Emitir `error` sem listener | Processo encerra (`Unhandled 'error' event`) | Registrar `on('error', ...)` |
| `off` com função anônima | Nada é removido | Guardar a referência da função |
| Adicionar listener a cada requisição sem remover | Vazamento de memória + `MaxListenersExceededWarning` | `once`, `off` ou `{ signal }` |
| Listener `async` que rejeita | Rejeição não tratada | `captureRejections: true` ou `try/catch` interno |
| Aguardar só `AbortSignal.timeout()` no top-level | O timer é *unref*: o processo encerra com "unsettled top-level await" | Haver outro trabalho pendente ou usar um `setTimeout` comum + `AbortController` |
| Arrow function esperando `this` = emissor | `this` é o escopo externo | Use `function` ou a variável do emissor |

## Vantagens e limitações

**Vantagens:** baixo acoplamento, múltiplos consumidores, ótimo para fluxos contínuos, nativo e leve.

**Limitações:** fluxo de controle menos explícito (difícil "seguir" quem reage a quê), sem garantia de entrega, sem *backpressure* (para isso, streams), erros de digitação em nomes de eventos não são detectados.

## Comparação com alternativas

| Necessidade | Ferramenta |
|---|---|
| Um resultado único | Promise / async-await |
| Vários eventos, mesmo processo | `EventEmitter` / `EventTarget` |
| Fluxo de dados com controle de vazão | Streams |
| Eventos entre processos/serviços | Mensageria (filas, pub/sub) |
| Compatibilidade com o navegador | `EventTarget` (também disponível no Node) |

## Resumo

- `EventEmitter` implementa o padrão observer; `emit` chama os listeners **sincronamente**, em ordem.
- O evento `error` é especial: sem listener, derruba o processo.
- `events.once`/`events.on` integram eventos com Promises e `for await`.
- Gerencie o ciclo de vida dos listeners para evitar vazamentos.

## Checklist de aprendizagem

- [ ] Sei explicar por que `emit` é síncrono e suas consequências.
- [ ] Sempre trato o evento `error`.
- [ ] Sei remover listeners corretamente (referência ou `signal`).
- [ ] Consumi eventos com `for await...of` usando `events.on`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Events — documentação da API](https://nodejs.org/api/events.html)
- [The Node.js Event Emitter — nodejs.org/learn](https://nodejs.org/en/learn/asynchronous-work/the-nodejs-event-emitter)
- [Error events](https://nodejs.org/api/events.html#error-events)
- [`events.on(emitter, eventName[, options])`](https://nodejs.org/api/events.html#eventsonemitter-eventname-options)
