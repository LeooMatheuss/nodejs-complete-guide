# Complementar — `os` e `process`

> Informações do sistema operacional (`node:os`) e controle do processo atual (`process`): ambiente, argumentos, memória, sinais, códigos de saída, eventos de ciclo de vida e desligamento gracioso.

[⬅ fs](../fs-e-fs-promises/README.md) · [Módulo 03](../../README.md) · [Próximo complementar ➡](../crypto/README.md)

## Objetivos de aprendizagem

- Consultar CPU, memória, rede, usuário e diretórios com `os`.
- Usar `process.memoryUsage`, `process.cpuUsage`, `process.hrtime.bigint` e `process.uptime`.
- Tratar sinais (`SIGINT`, `SIGTERM`) e implementar **desligamento gracioso**.
- Entender os eventos `exit`, `beforeExit`, `uncaughtException`, `unhandledRejection` e `warning`.

## Pré-requisitos

- [Primeiros passos](../../../01-fundamentos/03-primeiros-passos/README.md) (argv, env, exit codes).

## Introdução conceitual

**`os`** descreve a **máquina**: quantos núcleos, quanta memória, qual SO, interfaces de rede, diretório temporário. **`process`** descreve e controla **este processo**: PID, ambiente, argumentos, memória usada, sinais recebidos e como ele termina. `process` é global (também pode ser importado de `node:process`).

## Como funciona

### `os` — principais funções

| Função | Retorno |
|---|---|
| `os.availableParallelism()` | Núcleos utilizáveis (preferível a `cpus().length`, v18.14+) |
| `os.cpus()` | Detalhes por núcleo |
| `os.totalmem()` / `os.freemem()` | Bytes |
| `os.loadavg()` | Carga média 1/5/15 min (`[0,0,0]` no Windows) |
| `os.platform()`, `os.type()`, `os.release()`, `os.arch()` | Identificação do SO |
| `os.homedir()`, `os.tmpdir()`, `os.hostname()`, `os.userInfo()` | Ambiente do usuário |
| `os.networkInterfaces()` | Endereços de rede |
| `os.EOL` | `\n` ou `\r\n` |
| `os.constants.signals` | Números dos sinais |

### `process` — principais membros

| Membro | Descrição |
|---|---|
| `process.pid`, `ppid`, `platform`, `version(s)` | Identificação |
| `process.env`, `argv`, `execArgv`, `cwd()`, `chdir()` | Ambiente |
| `process.memoryUsage()` | `rss`, `heapTotal`, `heapUsed`, `external`, `arrayBuffers` |
| `process.cpuUsage([prev])` | Tempo de CPU (µs) em modo usuário/sistema |
| `process.hrtime.bigint()` | Relógio monotônico de alta resolução (ns) |
| `process.exitCode = n` / `process.exit(n)` | Encerrar |
| `process.on('SIGINT' | 'SIGTERM', fn)` | Sinais |
| `process.on('uncaughtException' | 'unhandledRejection', fn)` | Falhas não tratadas |
| `process.on('beforeExit' | 'exit', fn)` | Ciclo de vida (`exit` só aceita código síncrono) |
| `process.emitWarning(msg, { code })` | Avisos padronizados |
| `process.stdin/stdout/stderr` | Streams padrão |

### Desligamento gracioso

Orquestradores (Docker, Kubernetes, systemd) enviam **`SIGTERM`** e esperam alguns segundos antes de forçar com `SIGKILL`. Nesse intervalo o processo deve: parar de aceitar requisições, terminar as em andamento, fechar conexões com banco/filas e sair com código 0.

## Sintaxe e principais características

```js
let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`recebido ${signal}, encerrando...`);
  const force = setTimeout(() => process.exit(1), 10_000).unref(); // prazo máximo
  await new Promise((r) => server.close(r));
  await db.close();
  clearTimeout(force);
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Relatório da máquina e do processo com `os` e `process`. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Medição de tempo e CPU (`hrtime.bigint`, `cpuUsage`) e crescimento de memória. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Desligamento gracioso de um servidor HTTP com `SIGTERM` (o exemplo envia o sinal a si mesmo). |

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
process.once('SIGTERM', () => shutdown('SIGTERM'));      // 1
async function shutdown(signal) {
  const force = setTimeout(() => {                       // 2
    console.error('prazo esgotado; forçando saída');
    process.exit(1);
  }, 5_000).unref();                                     // 3
  server.close(() => {                                   // 4
    clearTimeout(force);
    process.exitCode = 0;                                // 5
  });
  server.closeIdleConnections();                         // 6
}
```

1. `once`: um segundo SIGTERM não reinicia o processo de desligamento.
2. Prazo de segurança: se algo travar, saímos com erro em vez de ficar pendurado até o `SIGKILL`.
3. `unref()` impede que esse timer, sozinho, mantenha o processo vivo.
4. `server.close` para de aceitar conexões e chama o callback quando as atuais terminarem.
5. Definimos o código e deixamos o Event Loop esvaziar naturalmente.
6. Conexões keep-alive ociosas seriam mantidas abertas; fechá-las acelera o encerramento.

## Casos de uso reais

- Health checks e endpoints de diagnóstico (memória, uptime, carga).
- Dimensionar pools de workers com `availableParallelism()`.
- Desligamento gracioso em contêineres.
- Monitorar vazamentos de memória observando `heapUsed` ao longo do tempo.

## Boas práticas

- Trate `SIGTERM` e `SIGINT` em serviços de longa duração.
- Em `uncaughtException`: registre o erro e **encerre** — o estado do processo é desconhecido. Não use esse evento para "continuar rodando".
- Use `process.exitCode` em vez de `process.exit()` quando possível.
- Meça durações com `performance.now()` ou `process.hrtime.bigint()` (monotônicos), não com `Date.now()`.
- Não exponha `os.userInfo()`, `process.env` ou caminhos internos em respostas HTTP.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| `process.exit()` logo após iniciar escrita assíncrona | Logs/dados perdidos | `exitCode` + deixar o loop esvaziar |
| Código assíncrono no evento `exit` | Nunca executa | Use `beforeExit` ou faça antes |
| Ignorar `SIGTERM` | Requisições cortadas no deploy | Desligamento gracioso |
| `os.cpus().length` em contêiner com limite de CPU | Superdimensiona workers | `os.availableParallelism()` e limites do orquestrador |
| Rodar `node` como PID 1 no Docker sem init | Sinais podem não ser tratados como esperado | `docker run --init` ou tratar sinais explicitamente |

## Vantagens e limitações

**Vantagens:** diagnóstico sem dependências; controle total do ciclo de vida.

**Limitações:** algumas informações variam por plataforma (`loadavg`, sinais no Windows — `SIGTERM` não existe nativamente no Windows); métricas de memória são do processo inteiro, não por requisição.

## Comparação com alternativas

| Necessidade | Nativo | Ferramenta |
|---|---|---|
| Métricas de processo | `process.memoryUsage`, `perf_hooks` | `prom-client` (Prometheus) |
| Desligamento gracioso | Sinais + `server.close` | `http-terminator`, `@godaddy/terminus` |
| Gerenciar processos | — | systemd, PM2, orquestradores |

## Resumo

- `os` = máquina; `process` = processo atual.
- Sinais + `server.close` = desligamento gracioso.
- `uncaughtException` é para registrar e sair, não para continuar.

## Checklist de aprendizagem

- [ ] Gerei um relatório de diagnóstico com `os` e `process`.
- [ ] Medi tempo de CPU de uma função.
- [ ] Implementei desligamento gracioso com prazo máximo.
- [ ] Sei a diferença entre os eventos `beforeExit` e `exit`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [OS — documentação da API](https://nodejs.org/api/os.html)
- [Process — documentação da API](https://nodejs.org/api/process.html)
- [Signal events](https://nodejs.org/api/process.html#signal-events)
- [Event: `uncaughtException` — uso correto](https://nodejs.org/api/process.html#warning-using-uncaughtexception-correctly)
