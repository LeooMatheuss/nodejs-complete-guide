# 05 — O módulo HTTP como sistema orientado a eventos

> Como um servidor HTTP do Node aplica tudo o que vimos no módulo: Event Loop, callbacks, eventos e streams. Foco no **modelo de execução** — a API detalhada do módulo `http` é estudada em [03 › Módulo HTTP](../../03-modulos-principais-nodejs/06-modulo-http/README.md).

[⬅ Aula anterior](../04-event-emitter/README.md) · [Módulo 02](../README.md) · [Próxima aula ➡](../06-event-loop-concorrencia/README.md)

## Objetivos de aprendizagem

- Reconhecer que `http.Server` é um `EventEmitter` e que `req`/`res` são **streams**.
- Ler o corpo de uma requisição por eventos (`data`/`end`) e com `for await`.
- Demonstrar que requisições lentas de I/O **não** bloqueiam outras, mas trabalho de CPU **bloqueia**.
- Detectar o cancelamento pelo cliente (`close`) e abortar o trabalho em andamento.

## Pré-requisitos

- [EventEmitter](../04-event-emitter/README.md) e [async/await](../03-async-await/README.md).
- Noções de HTTP: método, URL, cabeçalhos, status e corpo.

## Introdução conceitual

```js
const server = http.createServer((req, res) => { ... });
```

Esse callback é apenas um **listener do evento `request`**. A cada requisição, o Node:

1. aceita a conexão TCP (`connection`) — I/O gerenciado pela libuv;
2. interpreta o cabeçalho HTTP com o parser nativo (llhttp);
3. emite `request` com `req` (um `IncomingMessage`, **Readable stream**) e `res` (um `ServerResponse`, **Writable stream**);
4. volta ao Event Loop. O corpo chega depois, em pedaços (`data`), sem bloquear ninguém.

**Uma thread, milhares de conexões:** cada conexão ociosa custa apenas memória; nenhuma thread fica parada esperando.

## Como funciona

```text
cliente A ──┐                         ┌─ handler A: await db.query()  ──(espera I/O)──┐
cliente B ──┼─▶ libuv ─▶ evento ─────▶├─ handler B: await fetch()     ──(espera I/O)──┼─▶ respostas
cliente C ──┘   (epoll)   'request'   └─ handler C: responde na hora                  ┘
                    ▲                                                                  │
                    └────────────── Event Loop continua livre ◀────────────────────────┘
```

Quando um handler faz `await`, ele **devolve a thread** ao loop. Se fizer um laço de CPU de 2 segundos, **ninguém mais é atendido** durante esses 2 segundos.

### Eventos relevantes

| Objeto | Evento | Quando |
|---|---|---|
| `server` | `request` | Nova requisição HTTP |
| `server` | `connection` | Nova conexão TCP (pode carregar várias requisições com keep-alive) |
| `server` | `listening` / `close` / `error` | Servidor iniciou / fechou / falhou (ex.: `EADDRINUSE`) |
| `req` | `data` / `end` | Pedaço do corpo / fim do corpo |
| `res` | `finish` | Resposta totalmente entregue ao SO |
| `res` | `close` | Conexão encerrada (pela resposta concluída **ou** pelo cliente) |

## Sintaxe e principais características

```js
// Ler o corpo inteiro com async iteration (req é um Readable)
let size = 0;
const chunks = [];
for await (const chunk of req) {
  size += chunk.length;
  if (size > 1_000_000) throw new Error('corpo grande demais'); // proteção!
  chunks.push(chunk);
}
const body = Buffer.concat(chunks).toString('utf8');
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Servidor como EventEmitter: eventos `listening`, `connection`, `request`, `finish`, `close`. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Corpo lido por eventos e por `for await`, com limite de tamanho. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Concorrência medida: I/O lento × CPU bloqueante (servidor em processo filho); cancelamento quando o cliente desiste. |

Os exemplos iniciam o servidor em uma **porta aleatória** (`listen(0)`), fazem requisições a si mesmos com `fetch` e encerram (o exemplo 03 coloca o servidor em um processo filho: no mesmo processo, o laço de CPU bloquearia também o cliente e a medição ficaria errada) — assim rodam sozinhos e na validação automática. Para manter o servidor no ar e testar com o navegador ou `curl`, passe `--serve`:

```bash
node examples/01-exemplo-basico.js --serve
```

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
if (url.pathname === '/report') {
  const controller = new AbortController();              // 1
  res.on('close', () => {                                // 2
    if (!res.writableFinished) controller.abort();       // 3
  });
  try {
    await setTimeout(300, null, { signal: controller.signal }); // 4
    res.end('relatório pronto');
  } catch {
    console.log('cliente desistiu; trabalho cancelado'); // 5
  }
}
```

1. Um controlador por requisição.
2. `close` dispara quando a conexão termina — por sucesso **ou** porque o cliente desconectou.
3. `writableFinished` diferencia os dois casos: só abortamos se a resposta não foi concluída.
4. O trabalho (simulado) aceita `signal` — como `fetch`, consultas de banco modernas, `fs/promises` e `timers/promises`.
5. Sem o cancelamento, o servidor gastaria recursos produzindo uma resposta que ninguém vai receber.

## Casos de uso reais

- APIs que agregam dados de serviços lentos (o handler espera sem bloquear outros clientes).
- Upload de arquivos lido como stream (sem carregar tudo na memória).
- Cancelamento de consultas caras quando o usuário fecha a página.

## Boas práticas

- Trate `server.on('error')` — por exemplo, porta em uso (`EADDRINUSE`).
- **Limite o tamanho do corpo** — ler sem limite é uma vulnerabilidade de negação de serviço.
- Nunca faça trabalho CPU-bound pesado dentro do handler; delegue a Worker Threads ou filas.
- Propague o cancelamento (`AbortSignal`) para o trabalho iniciado pela requisição.
- Implemente desligamento gracioso: `server.close()` em `SIGTERM`.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Esquecer `res.end()` | Cliente espera até o timeout | Toda rota termina a resposta, inclusive em erro |
| Escrever após `end()` | `ERR_STREAM_WRITE_AFTER_END` | Usar `return` após responder |
| Ler `req.body` | `undefined` — o módulo `http` não faz parse | Ler o stream (ou usar um framework) |
| Laço síncrono pesado no handler | Todos os clientes esperam | Worker Threads |
| Exceção não tratada em handler `async` | Rejeição não tratada derruba o processo | `try/catch` no handler e resposta 500 |

## Vantagens e limitações

**Vantagens:** altíssima concorrência de I/O com pouca memória, controle total sobre o protocolo, streams nativos.

**Limitações:** API de baixo nível (roteamento, parse de corpo e erros são manuais); CPU-bound degrada todos os clientes; uma exceção não tratada derruba todas as conexões do processo.

## Comparação com alternativas

| Modelo | Exemplo | Custo por conexão concorrente |
|---|---|---|
| Event loop (single thread) | Node.js, Nginx | Baixo (estrutura em memória) |
| Thread por requisição | Servidores Java tradicionais, Apache prefork | Alto (pilha de thread) |
| Threads virtuais / green threads | Go, Java 21 virtual threads | Baixo, com paralelismo real |

## Resumo

- `createServer(handler)` = listener do evento `request`.
- `req` é Readable e `res` é Writable: o corpo flui em pedaços.
- `await` libera a thread; laços de CPU a prendem.
- Use `res.on('close')` + `AbortController` para cancelar trabalho abandonado.

## Checklist de aprendizagem

- [ ] Listei os eventos do servidor e de `req`/`res` e sei quando cada um dispara.
- [ ] Li um corpo JSON com limite de tamanho.
- [ ] Demonstrei que CPU bloqueia outras requisições e I/O não.
- [ ] Cancelei trabalho quando o cliente desconectou.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [HTTP — documentação da API](https://nodejs.org/api/http.html)
- [Anatomy of an HTTP Transaction — nodejs.org/learn](https://nodejs.org/en/learn/http/anatomy-of-an-http-transaction)
- [Don't Block the Event Loop (or the Worker Pool)](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)
