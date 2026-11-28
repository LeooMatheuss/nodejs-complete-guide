# Complementar — `URL` e `timers`

> A API WHATWG `URL`/`URLSearchParams` para construir e interpretar endereços com segurança, e o módulo `timers` (callbacks e `timers/promises`) para agendar, repetir, cancelar e não prender o processo com `unref`.

[⬅ Buffer e stream](../buffer-e-stream/README.md) · [Módulo 03](../../README.md) · [Próximo complementar ➡](../child-process-e-worker-threads/README.md)

## Objetivos de aprendizagem

- Interpretar e montar URLs com `URL` e `URLSearchParams` (sem concatenar strings).
- Converter entre caminhos de arquivo e URLs `file://` (`fileURLToPath`, `pathToFileURL`).
- Usar `setTimeout`, `setInterval`, `setImmediate` e suas versões Promise.
- Cancelar timers com `clear*` e `AbortSignal`; entender `ref`/`unref`.
- Implementar *debounce*, *throttle* e repetição em intervalo sem sobreposição.

## Pré-requisitos

- [Event Loop em profundidade](../../../02-arquitetura-assincrona-event-driven/06-event-loop-concorrencia/README.md).

## Introdução conceitual

**URL:** o Node implementa o padrão WHATWG — o mesmo dos navegadores — via a classe global `URL`. A antiga `url.parse()` é **legada** e tem comportamentos inseguros com entradas malformadas; não a use em código novo.

**Timers:** agendam callbacks na fase *timers* (`setTimeout`/`setInterval`) ou *check* (`setImmediate`) do Event Loop. O atraso é um **mínimo**, não uma garantia: se o loop estiver ocupado, o callback atrasa.

## Como funciona

### Anatomia de uma URL

```text
  https://ana:segredo@api.exemplo.com:8443/v1/pedidos?status=pago&page=2#topo
  └─┬──┘  └──┬──┘└─┬──┘└──────┬──────┘└─┬┘└────┬────┘└────────┬───────┘└─┬─┘
 protocol username password  hostname  port pathname         search     hash
                           └──────── host ────────┘
          └────────────────────── origin: https://api.exemplo.com:8443 ┘ (sem credenciais)
```

| API | Uso |
|---|---|
| `new URL(input, base?)` | Interpretar (lança `TypeError` se inválida) |
| `URL.canParse(input, base?)` | Validar sem exceção (v19.9/18.17+) |
| `url.searchParams.get/set/append/delete/getAll/has` | Query string (codificação automática) |
| `new URLSearchParams(obj)` | Montar query string a partir de objeto |
| `url.href` / `toString()` / `toJSON()` | Serializar |
| `fileURLToPath(url)` / `pathToFileURL(path)` (`node:url`) | Arquivo ↔ URL |

### Timers

| Callback | Promise (`node:timers/promises`) | Fase |
|---|---|---|
| `setTimeout(fn, ms, ...args)` | `await setTimeout(ms, value, { signal, ref })` | timers |
| `setInterval(fn, ms)` | `for await (const _ of setInterval(ms))` | timers |
| `setImmediate(fn)` | `await setImmediate(value)` | check |
| `clearTimeout/clearInterval/clearImmediate` | `signal` (AbortController) | — |

`timer.unref()` diz ao Node: "não mantenha o processo vivo só por causa deste timer". `timer.ref()` desfaz. `timer.refresh()` reinicia a contagem sem criar outro timer.

## Sintaxe e principais características

```js
const url = new URL('/v1/search', 'https://api.exemplo.com');
url.searchParams.set('q', 'café & pão'); // codifica: q=caf%C3%A9+%26+p%C3%A3o
url.searchParams.set('page', '2');

import { setTimeout as sleep, setInterval as every } from 'node:timers/promises';
await sleep(500);
for await (const _ of every(1000)) { /* a cada segundo; break para parar */ }
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Anatomia de URL, `searchParams`, URLs relativas, `canParse`, `file://`. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Timers: atraso real, `unref`, `refresh`, cancelamento com `AbortSignal`, intervalo assíncrono. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Validação de URL contra SSRF básico (protocolo/host permitido), *debounce*, *throttle* e *polling* sem sobreposição. |

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js` (*polling* sem sobreposição):

```js
async function poll(task, intervalMs, { signal }) {
  while (!signal.aborted) {
    const started = performance.now();
    await task();                                              // 1
    const elapsed = performance.now() - started;
    await sleep(Math.max(0, intervalMs - elapsed), undefined, { signal }) // 2
      .catch(() => {});                                        // 3
  }
}
```

1. A próxima execução só começa depois que a anterior termina. Com `setInterval(task, ms)`, se `task` demorasse mais que `ms`, execuções se **sobreporiam**.
2. Desconta o tempo gasto para manter a cadência; o `signal` interrompe a espera imediatamente.
3. O abort rejeita a espera com `AbortError`; ignoramos porque é o fim esperado do laço.

## Casos de uso reais

- Montar URLs de APIs com parâmetros de busca do usuário.
- Validar URLs de *webhooks* cadastradas por clientes (evitar SSRF).
- Timeouts, retries com espera, *heartbeats*, coleta periódica de métricas.
- *Debounce* de eventos de arquivo (`fs.watch`) e *throttle* de logs.

## Boas práticas

- Nunca concatene query strings manualmente; use `searchParams`.
- Valide protocolo e host de URLs fornecidas por usuários antes de fazer requisições a partir do servidor.
- Use `unref()` em timers de manutenção (limpeza de cache, métricas) para não impedir o encerramento.
- Sempre guarde e limpe timers criados por objetos com ciclo de vida (conexões, requisições).
- Prefira laço assíncrono a `setInterval` quando a tarefa é assíncrona e pode demorar.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| `url.parse()` | API legada, parsing inconsistente | `new URL()` |
| `new URL('/caminho')` sem base | `TypeError: Invalid URL` | Passar a base |
| `setInterval` com tarefa async lenta | Execuções sobrepostas | Laço com `await sleep` |
| Timer esquecido | Processo não termina; vazamento | `clearTimeout`, `unref`, `signal` |
| Confiar em `setTimeout` para precisão | Atraso depende do loop | Medir com `performance.now()`; tolerar variação |
| Atraso > 2³¹−1 ms (~24,8 dias) | O Node usa 1 ms e emite aviso | Reagendar em etapas |

## Vantagens e limitações

**Vantagens:** `URL` é padronizada e idêntica ao navegador; `timers/promises` integra com `async/await` e `AbortSignal`.

**Limitações:** `URL` não protege sozinha contra SSRF (é preciso validar DNS/IPs resolvidos); timers não são adequados para agendamentos de calendário (use cron/filas).

## Comparação com alternativas

| Necessidade | Nativo | Alternativa |
|---|---|---|
| Parse de URL | `URL` | — |
| Agendamento tipo cron | Timers + lógica | `node-cron`, cron do SO, filas com *delayed jobs* |
| Debounce/throttle | Implementação própria | `lodash.debounce`/`throttle` |

## Resumo

- `URL`/`URLSearchParams` = forma segura de ler e montar URLs.
- Timers têm atraso mínimo; `unref` libera o processo; `signal` cancela.
- Tarefas periódicas assíncronas: laço com `await sleep`, não `setInterval`.

## Checklist de aprendizagem

- [ ] Montei uma URL com parâmetros acentuados sem concatenar strings.
- [ ] Converti entre caminho de arquivo e URL `file://`.
- [ ] Cancelei um timer com `AbortController`.
- [ ] Implementei debounce e throttle.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [URL — documentação da API](https://nodejs.org/api/url.html)
- [Timers — documentação da API](https://nodejs.org/api/timers.html)
- [Discover JavaScript Timers — nodejs.org/learn](https://nodejs.org/en/learn/asynchronous-work/discover-javascript-timers)
- [WHATWG URL Standard](https://url.spec.whatwg.org/)
- [OWASP — Server Side Request Forgery Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
