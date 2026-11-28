# Complementar — `child_process` e `worker_threads`

> Paralelismo real no Node.js: executar outros programas (`child_process`), criar processos Node com canal de mensagens (`fork`) e rodar JavaScript em threads paralelas (`worker_threads`) para tarefas CPU-bound — com segurança contra injeção de comandos.

[⬅ URL e timers](../url-e-timers/README.md) · [Módulo 03](../../README.md) · [Próximo módulo ➡](../../../04-npm/README.md)

## Objetivos de aprendizagem

- Escolher entre `spawn`, `execFile`, `exec` e `fork`.
- Evitar **injeção de comandos** (nunca interpolar entrada do usuário em `exec`/`shell: true`).
- Trocar mensagens com processos filhos via IPC.
- Usar `Worker`, `parentPort`, `workerData` e `MessageChannel`.
- Construir um *pool* simples de workers e medir o ganho com CPU-bound.

## Pré-requisitos

- [Event Loop e concorrência](../../../02-arquitetura-assincrona-event-driven/06-event-loop-concorrencia/README.md), [os e process](../os-e-process/README.md).

## Introdução conceitual

| | Processo filho | Worker thread |
|---|---|---|
| Isolamento | Total (memória e falhas separadas) | Mesmo processo; heap V8 separado |
| Custo de criação | Alto (~dezenas de MB, dezenas de ms) | Menor (ainda assim, reutilize) |
| Comunicação | stdio, IPC (JSON serializado) | `postMessage` (structured clone), `SharedArrayBuffer`, transferência de `ArrayBuffer` |
| Pode rodar | Qualquer programa (ffmpeg, git, python) | Apenas JavaScript/WASM |
| Uso típico | Ferramentas externas, isolamento | Cálculo pesado: hashing próprio, compressão, parsing, imagens |

## Como funciona

### `child_process`

| Função | Shell? | Saída | Quando usar |
|---|---|---|---|
| `spawn(cmd, args)` | Não (padrão) | Streams | Saídas grandes/contínuas, processos longos |
| `execFile(file, args)` | Não | Bufferizada (`maxBuffer`) | Rodar um programa e ler a saída |
| `exec(command)` | **Sim** | Bufferizada | Raramente — só com comandos fixos, sem entrada externa |
| `fork(modulePath)` | Não | IPC + stdio | Processos Node que trocam mensagens |

Versões `*Sync` bloqueiam o Event Loop — aceitáveis apenas em scripts.

### Injeção de comandos

```js
// ✖ VULNERÁVEL: filename = "a.txt; rm -rf ~"
exec(`wc -l ${filename}`);

// ✔ Argumentos separados, sem shell: o nome é tratado como um único argumento
execFile('wc', ['-l', filename]);
```

### `worker_threads`

```js
// main.js
const worker = new Worker(new URL('./worker.js', import.meta.url), { workerData: { n: 40 } });
worker.on('message', (result) => console.log(result));
worker.on('error', console.error);

// worker.js
import { parentPort, workerData } from 'node:worker_threads';
parentPort.postMessage(fibonacci(workerData.n));
```

## Sintaxe e principais características

- `child.stdout.on('data')`, `child.on('exit', (code, signal) => ...)`, `child.kill('SIGTERM')`.
- Opções: `cwd`, `env` (passe só o necessário), `timeout`, `signal` (AbortSignal), `maxBuffer`.
- `worker.postMessage(value, [transferList])` — transferir `ArrayBuffer` evita cópia.
- `worker.terminate()`, `resourceLimits: { maxOldGenerationSizeMb }`.
- `isMainThread`, `threadId`, `MessageChannel`, `BroadcastChannel`.

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | `execFile` e `spawn` com o próprio binário do Node (portável); código de saída; timeout; por que evitar `exec`. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | `fork` com IPC: processo filho que processa tarefas e responde mensagens. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Pool de Worker Threads para CPU-bound, comparando com execução na thread principal. |
| [workers/](examples/workers/) | Apoio | Scripts executados pelos exemplos 02 e 03. |

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js` (pool):

```js
#dispatch() {
  const idle = this.#workers.find((w) => !w.busy);           // 1
  if (!idle || this.#queue.length === 0) return;
  const { task, resolve, reject } = this.#queue.shift();     // 2
  idle.busy = true;
  idle.worker.once('message', (msg) => {                     // 3
    idle.busy = false;
    msg.error ? reject(new Error(msg.error)) : resolve(msg.result);
    this.#dispatch();                                        // 4
  });
  idle.worker.postMessage(task);                             // 5
}
```

1. Procura um worker livre — os workers são criados **uma vez** e reutilizados (criar um por tarefa desperdiça o ganho).
2. Retira a próxima tarefa da fila (FIFO).
3. Aguarda a resposta daquele worker específico.
4. Ao terminar, tenta despachar a próxima tarefa.
5. Envia a tarefa por *structured clone* (cópia). Para dados binários grandes, transfira `ArrayBuffer`s.

## Casos de uso reais

- Gerar miniaturas de imagens, PDFs ou vídeos (ferramentas externas via `spawn`).
- Executar `git`, `ffmpeg`, `pg_dump` a partir de uma ferramenta de automação.
- Hash/compressão/parsing pesados em workers para não travar uma API.
- Isolar código não confiável ou instável em processos separados.

## Boas práticas

- Prefira `execFile`/`spawn` sem shell; **nunca** passe entrada do usuário para `exec` ou `shell: true`.
- Defina `timeout`/`signal` e `maxBuffer`; trate `error` **e** `exit`.
- Passe um `env` mínimo para processos filhos (não vaze segredos do processo pai).
- Reutilize workers (pool); dimensione por `os.availableParallelism()`.
- Trate `error` e `exit` dos workers e recrie-os se caírem.
- Considere bibliotecas maduras de pool (`piscina`) em produção.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| `exec` com entrada do usuário | Execução remota de comandos | `execFile` com array de argumentos |
| Ignorar `stderr`/código de saída | Falhas silenciosas | Checar `code`, logar `stderr` |
| Criar um Worker por requisição | Lento e caro em memória | Pool |
| Enviar objetos enormes por `postMessage` | Cópia lenta | Transferir `ArrayBuffer` / `SharedArrayBuffer` |
| Usar workers para I/O | Sem ganho (I/O já é assíncrono) | Workers só para CPU-bound |
| `spawn('cmd')` no Windows para `.bat/.cmd` sem shell | `EINVAL` (mudança de segurança nas versões recentes) | Consultar a documentação; validar argumentos rigorosamente |

## Vantagens e limitações

**Vantagens:** paralelismo real, uso de todos os núcleos, integração com o ecossistema de ferramentas do SO.

**Limitações:** custo de criação e de serialização de mensagens; mais complexidade (ciclo de vida, falhas, depuração); workers compartilham o processo — um `process.exit()` em um worker encerra só o worker, mas falta de memória pode afetar o processo todo.

## Comparação com alternativas

| Necessidade | Opção |
|---|---|
| Escalar um servidor HTTP em vários núcleos | `node:cluster` ou várias réplicas atrás de um balanceador (preferível em contêineres) |
| CPU-bound dentro de um serviço | `worker_threads` (pool) |
| Executar programas externos | `child_process` |
| Tarefas longas e desacopladas | Fila de jobs + serviço de workers separado |

## Resumo

- `child_process`: outros programas; prefira `execFile`/`spawn` sem shell.
- `fork`: processos Node com IPC.
- `worker_threads`: JavaScript em paralelo para CPU-bound; use pool.

## Checklist de aprendizagem

- [ ] Sei explicar a diferença entre `spawn`, `execFile`, `exec` e `fork`.
- [ ] Sei por que `exec` com entrada externa é perigoso.
- [ ] Criei um processo com IPC.
- [ ] Usei um pool de workers e medi o ganho.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Child process — documentação da API](https://nodejs.org/api/child_process.html)
- [Worker threads — documentação da API](https://nodejs.org/api/worker_threads.html)
- [Cluster — documentação da API](https://nodejs.org/api/cluster.html)
- [OWASP — OS Command Injection Defense Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html)
