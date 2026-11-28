# 02 — Promises

> Um objeto que representa o resultado **futuro** de uma operação assíncrona. Estados, encadeamento, tratamento de erros e os combinadores `Promise.all`, `allSettled`, `race` e `any`.

[⬅ Aula anterior](../01-callbacks/README.md) · [Módulo 02](../README.md) · [Próxima aula ➡](../03-async-await/README.md)

## Objetivos de aprendizagem

- Descrever os estados de uma Promise: **pending**, **fulfilled** e **rejected** (as duas últimas = *settled*).
- Encadear operações com `.then()` entendendo o que cada `then` **retorna**.
- Tratar erros com `.catch()` e executar limpeza com `.finally()`.
- Escolher o combinador certo: `all`, `allSettled`, `race`, `any`.
- Criar Promises a partir de callbacks e eventos, incluindo `Promise.withResolvers()`.

## Pré-requisitos

- [Callbacks](../01-callbacks/README.md).

## Introdução conceitual

Callbacks invertem o controle: você entrega sua continuação para outra função e confia que ela vai chamá-la uma vez, com os argumentos certos. Uma **Promise** devolve o controle a você: a função retorna um **objeto** que você pode guardar, passar adiante, combinar e observar.

```text
             resolve(valor)
 pending ─────────────────────▶ fulfilled (valor)
    │
    └─────────────────────────▶ rejected (motivo)
             reject(erro) ou throw
```

Garantias da especificação:

1. Uma Promise muda de estado **no máximo uma vez** (fim do "callback chamado duas vezes").
2. Handlers (`then`/`catch`) são **sempre assíncronos** — executados como **microtasks** (fim do "Zalgo").
3. Um handler registrado depois de a Promise já estar resolvida ainda é chamado.

## Como funciona

### Encadeamento

`then` **sempre retorna uma nova Promise**, resolvida com o valor retornado pelo handler:

| O handler... | A Promise retornada por `then`... |
|---|---|
| retorna um valor `v` | é resolvida com `v` |
| retorna uma Promise `p` | "segue" `p` (adota seu estado) |
| lança um erro `e` | é rejeitada com `e` |
| não existe para aquele caso | repassa o valor/erro adiante |

Por isso um único `.catch()` no fim captura erros de **qualquer** etapa anterior.

### Combinadores

| Método | Resolve quando | Rejeita quando | Uso típico |
|---|---|---|---|
| `Promise.all(ps)` | **todas** cumprem (array na ordem original) | **a primeira** rejeita | Dependências obrigatórias em paralelo |
| `Promise.allSettled(ps)` | todas terminam (nunca rejeita) | — | Lotes em que falhas parciais são aceitáveis |
| `Promise.race(ps)` | a primeira a terminar cumpre | a primeira a terminar rejeita | Timeout |
| `Promise.any(ps)` | a primeira a **cumprir** | **todas** rejeitam (`AggregateError`) | Réplicas/espelhos redundantes |

> ⚠ `Promise.all` **não cancela** as outras operações quando uma falha — elas continuam rodando. Para cancelar de fato, use `AbortController` (ver [async/await](../03-async-await/README.md)).

## Sintaxe e principais características

```js
const p = new Promise((resolve, reject) => {
  // executor roda IMEDIATAMENTE (de forma síncrona)
  setTimeout(() => resolve('ok'), 100);
});

p.then((v) => v.toUpperCase())
 .then((v) => console.log(v))
 .catch((err) => console.error(err))
 .finally(() => console.log('sempre executa'));

Promise.resolve(42);           // já cumprida
Promise.reject(new Error('x')); // já rejeitada
const { promise, resolve, reject } = Promise.withResolvers(); // ES2024, Node 22+
```

> **Diferença entre versões:** `Promise.withResolvers` está disponível a partir do Node 22. `Promise.try` (ES2025) **não** existe no Node 22 — chega com versões mais novas do V8.

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Estados, `then/catch/finally` e o que cada `then` retorna. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | `all`, `allSettled`, `race` e `any` em um cenário de chamadas a serviços. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | "Promisificar" callbacks e eventos; `withResolvers`; rejeições não tratadas. |

## Explicação linha por linha

Trecho de `02-exemplo-intermediario.js`:

```js
function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {                  // 1
    timer = setTimeout(() => reject(new Error(`timeout de ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout])                        // 2
    .finally(() => clearTimeout(timer));                         // 3
}
```

1. Cria uma Promise que **só rejeita** após `ms` milissegundos.
2. `race` adota o resultado de quem terminar primeiro: a operação ou o timeout.
3. `finally` limpa o timer em qualquer caso. Sem isso, o timer pendente mantém o processo vivo e desperdiça recursos.

## Casos de uso reais

- Buscar dados de vários microsserviços em paralelo (`Promise.all`).
- Enviar notificações em lote e reportar quais falharam (`allSettled`).
- Limitar o tempo de uma chamada externa (`race` + timeout).
- Consultar o espelho/CDN mais rápido que responder com sucesso (`any`).

## Boas práticas

- **Sempre retorne** a Promise dentro de um `then` — esquecer o `return` "quebra" a corrente.
- Termine toda corrente com `.catch()` (ou `await` dentro de `try/catch`).
- Rejeite com objetos `Error`, nunca com strings: você ganha stack trace.
- Prefira as APIs nativas já baseadas em Promise (`node:fs/promises`, `node:timers/promises`, `node:stream/promises`, `node:dns/promises`).

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Esquecer `return` dentro do `then` | A próxima etapa recebe `undefined` e não espera | `return outraPromise()` |
| Promise sem `.catch` | `unhandledRejection` → o processo **encerra** (padrão desde Node 15) | Tratar todas as rejeições |
| "Promise hell" (`then` aninhado em `then`) | Mesmo problema do callback hell | Encadear em vez de aninhar |
| Usar `new Promise` em volta de algo que já é Promise | Código redundante, erros perdidos ("explicit construction anti-pattern") | Retornar a Promise existente |
| Usar `Promise.all` com operações que devem ser sequenciais | Corrida/sobrecarga | Laço com `await` ou limite de concorrência |

## Vantagens e limitações

**Vantagens:** composição (combinadores), garantias de execução única e assíncrona, tratamento de erro centralizado, base do `async/await`.

**Limitações:** não são canceláveis por si só, representam **um único valor** (para vários valores ao longo do tempo use eventos ou async iterators), e são *eager* — a operação começa quando a Promise é criada.

## Comparação com alternativas

- **Callbacks:** mais baratos e ainda usados em eventos, mas difíceis de compor.
- **async/await:** sintaxe sobre Promises — mesma semântica, leitura sequencial.
- **Observables (RxJS):** múltiplos valores, cancelamento e operadores; dependência externa e curva de aprendizado maior.

## Resumo

- Promise = valor futuro com três estados e transição única.
- `then` retorna nova Promise → encadeamento e propagação de erros.
- Combinadores: `all` (todas), `allSettled` (todas, sem falhar), `race` (primeira), `any` (primeira com sucesso).
- Rejeição não tratada encerra o processo no Node moderno.

## Checklist de aprendizagem

- [ ] Sei prever o valor recebido por cada `then` em uma corrente.
- [ ] Sei escolher entre `all`, `allSettled`, `race` e `any`.
- [ ] Sei implementar um timeout com `race` sem vazar timers.
- [ ] Sei converter um callback ou evento em Promise.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Discover Promises in Node.js — nodejs.org/learn](https://nodejs.org/en/learn/asynchronous-work/discover-promises-in-nodejs)
- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- [MDN — Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
- [Evento `unhandledRejection`](https://nodejs.org/api/process.html#event-unhandledrejection)
- [CLI `--unhandled-rejections`](https://nodejs.org/api/cli.html#--unhandled-rejectionsmode)
