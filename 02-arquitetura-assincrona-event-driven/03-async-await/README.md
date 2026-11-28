# 03 — Async/Await

> Sintaxe que permite escrever código assíncrono com aparência sequencial, sobre Promises. Tratamento de exceções assíncronas, execução sequencial × paralela, cancelamento com `AbortController` e iteração assíncrona.

[⬅ Aula anterior](../02-promises/README.md) · [Módulo 02](../README.md) · [Próxima aula ➡](../04-event-emitter/README.md)

## Objetivos de aprendizagem

- Entender que `async` sempre retorna uma Promise e `await` pausa **apenas a função atual**.
- Tratar erros com `try/catch/finally` e encadear causas com `new Error(msg, { cause })`.
- Distinguir execução **sequencial** de **paralela** e evitar o "await em série acidental".
- Cancelar operações com `AbortController` e `AbortSignal.timeout()`.
- Consumir fluxos de dados com `for await...of`.

## Pré-requisitos

- [Promises](../02-promises/README.md).

## Introdução conceitual

```js
async function getUser(id) {
  const res = await fetch(`https://api.example.com/users/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
```

- `async function` → o valor retornado é embrulhado em uma Promise cumprida; um `throw` vira Promise rejeitada.
- `await p` → suspende a função até `p` terminar; devolve o valor ou **lança** o motivo da rejeição.
- Enquanto a função está suspensa, **o Event Loop continua livre** para outras tarefas. `await` não bloqueia a thread.

## Como funciona

Cada `await` divide a função em "pedaços". Ao encontrar `await`, o motor salva o estado da função (variáveis locais e ponto de execução), retorna o controle ao chamador e agenda a continuação como **microtask** quando a Promise aguardada terminar.

```text
async function f() {        chamador          event loop
  a();          ───────────▶ (síncrono)
  await x;      ── suspende ─▶ continua seu código
  b();          ◀── microtask quando x termina ──
}
```

### Sequencial × paralelo

```js
// ✖ Sequencial acidental: ~300ms (100 + 100 + 100)
const a = await getA(); const b = await getB(); const c = await getC();

// ✔ Paralelo: ~100ms (as três começam juntas)
const [a, b, c] = await Promise.all([getA(), getB(), getC()]);
```

Use sequencial **somente** quando uma etapa depende da anterior ou quando é preciso limitar a carga.

### Await no nível superior

Em **ES Modules** é possível usar `await` fora de funções (*top-level await*). Em CommonJS, não — envolva em uma `async function main()`.

## Sintaxe e principais características

```js
async function handler() {
  const controller = new AbortController();
  try {
    const data = await operation({ signal: controller.signal });
    return data;
  } catch (error) {
    if (error.name === 'AbortError') return null;  // cancelamento esperado
    throw new Error('Falha ao processar', { cause: error }); // preserva a causa
  } finally {
    // limpeza: fechar arquivos, liberar conexões...
  }
}

// Timeout nativo (Node 17.3+):
await fetch(url, { signal: AbortSignal.timeout(5_000) });

// Iteração assíncrona:
for await (const line of readline.createInterface({ input: stream })) { /* ... */ }
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Mesmo fluxo com `then` e com `async/await`; `try/catch/finally`; `Error.cause`. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Sequencial × paralelo medido; armadilha do `forEach` com `async`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Cancelamento com `AbortController`, `AbortSignal.timeout`/`any` e `for await` em um arquivo de log. |

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
async function fetchWithRetry(task, { retries, signal }) {
  for (let attempt = 1; ; attempt++) {
    signal?.throwIfAborted();                              // 1
    try {
      return await task({ signal, attempt });              // 2
    } catch (error) {
      if (signal?.aborted || attempt > retries) throw error; // 3
      await setTimeout(2 ** attempt * 10, undefined, { signal });        // 4
    }
  }
}
```

1. Se o sinal já foi abortado, lança `AbortError` imediatamente — não inicia nova tentativa.
2. `return await` (e não só `return`) é necessário **dentro de `try`**: sem o `await`, uma rejeição escaparia do `catch`.
3. Cancelamento não deve ser re-tentado; nem tentativas além do limite. Verificamos `signal.aborted` em vez de `error.name`, porque APIs diferentes sinalizam o cancelamento de formas diferentes: `timers/promises` rejeita com `AbortError` (motivo em `error.cause`), enquanto `signal.throwIfAborted()` lança o próprio motivo (ex.: `TimeoutError`).
4. *Backoff* exponencial (20, 40, 80 ms...). `timers/promises.setTimeout` aceita `signal`: se abortado durante a espera, rejeita imediatamente.

## Casos de uso reais

- Handlers de rotas HTTP que consultam banco e serviços externos.
- Scripts de migração que processam registros em sequência controlada.
- Leitura de arquivos grandes linha a linha (`for await` + `readline`).
- Cancelar uma operação quando o cliente HTTP desconecta (`req.on('close')` → `controller.abort()`).

## Boas práticas

- Paralelize operações independentes com `Promise.all`/`allSettled`.
- Use `return await` dentro de `try` quando quiser capturar a rejeição ali.
- Propague `signal` por toda a cadeia de chamadas que suportam cancelamento.
- Adicione contexto aos erros com `{ cause }` em vez de perder o erro original.
- Nunca deixe uma Promise "solta" (*floating*): ou aguarde, ou trate com `.catch`.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| `array.forEach(async (x) => await f(x))` | `forEach` não espera; erros viram rejeições não tratadas | `for...of` (sequencial) ou `Promise.all(array.map(f))` |
| `await` em laço para itens independentes | Lentidão (tempo somado) | `Promise.all` com limite de concorrência |
| `return promise` dentro de `try` | `catch` não captura a rejeição | `return await promise` |
| Esquecer `await` | Recebe uma Promise em vez do valor; `if (promise)` é sempre verdadeiro | Lint `require-await`/`no-floating-promises` |
| Capturar e ignorar erros (`catch {}`) | Falhas silenciosas | Tratar, registrar ou relançar |

## Vantagens e limitações

**Vantagens:** legibilidade de código síncrono, `try/catch` natural, stack traces assíncronos melhores (o V8 reconstrói a cadeia de `await`), fácil de depurar com breakpoints.

**Limitações:** facilita escrever código acidentalmente sequencial; `await` só funciona dentro de `async` (ou top-level em ESM); cancelamento não é automático — precisa de `AbortSignal`.

## Comparação com alternativas

| Situação | Melhor ferramenta |
|---|---|
| Um valor futuro | `async/await` |
| Vários valores ao longo do tempo (stream, eventos) | `for await...of` sobre async iterables; `events.on` |
| Combinação de várias operações | `Promise.all`/`allSettled`/`any` + `await` |
| Fluxos contínuos com backpressure | [Streams](../../03-modulos-principais-nodejs/complementares/buffer-e-stream/README.md) |

## Resumo

- `async` retorna Promise; `await` suspende apenas a função atual.
- Erros assíncronos voltam a ser capturáveis com `try/catch`.
- Paralelize o que é independente; serialize apenas o que depende.
- `AbortController`/`AbortSignal` são o mecanismo padrão de cancelamento no Node.

## Checklist de aprendizagem

- [ ] Sei por que `forEach` com `async` não espera.
- [ ] Sei quando `return await` é necessário.
- [ ] Converti um fluxo sequencial em paralelo e medi a diferença.
- [ ] Cancelei uma operação com `AbortSignal.timeout`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [MDN — async function](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [MDN — await](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await)
- [`AbortController` e `AbortSignal` (Globals)](https://nodejs.org/api/globals.html#class-abortcontroller)
- [Timers Promises API](https://nodejs.org/api/timers.html#timers-promises-api)
- [`readline` — exemplo de leitura linha a linha](https://nodejs.org/api/readline.html#example-read-file-stream-line-by-line)
