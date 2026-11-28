# 01 — Introdução ao Node.js

> O que é o Node.js, de onde ele veio, como o V8 e a libuv trabalham juntos e por que um runtime de thread única consegue atender milhares de conexões simultâneas.

[⬅ Módulo 01](../README.md) · [Próxima aula ➡](../02-instalacao-configuracao/README.md)

## Objetivos de aprendizagem

- Definir Node.js com precisão: **runtime**, não linguagem nem framework.
- Explicar o papel do **V8**, da **libuv** e das **bindings** em C++.
- Diferenciar JavaScript no navegador de JavaScript no Node.js.
- Descrever, em alto nível, o **Event Loop** e o modelo de I/O não bloqueante.
- Entender por que "single thread" não significa "faz uma coisa de cada vez".

## Pré-requisitos

- JavaScript básico: variáveis, funções, objetos, arrays e arrow functions.
- Familiaridade com o terminal (executar comandos, navegar entre pastas).

## Introdução conceitual

**Node.js é um ambiente de execução (runtime) de JavaScript fora do navegador.** Ele pega o motor de JavaScript do Chrome — o **V8** — e o combina com uma biblioteca de I/O assíncrono — a **libuv** — e um conjunto de APIs próprias (`fs`, `http`, `net`, `crypto`, `stream`...). O resultado é uma plataforma capaz de ler arquivos, abrir sockets, criar servidores e executar processos.

### Breve histórico

| Ano | Marco |
|---|---|
| 2009 | Ryan Dahl apresenta o Node.js na JSConf EU, propondo I/O não bloqueante como padrão. |
| 2010 | Surge o **npm**, gerenciador de pacotes que se tornaria o maior registro de software do mundo. |
| 2014 | Divergências de governança levam ao fork **io.js**. |
| 2015 | io.js e Node.js se reúnem sob a **Node.js Foundation**; nasce a política de versões **LTS**. |
| 2019 | A Node.js Foundation e a JS Foundation formam a **OpenJS Foundation**. |
| 2020+ | Suporte estável a **ES Modules**, `fetch` nativo (v18), test runner nativo (`node:test`, estável na v20), `--watch` e `--env-file` (v20.6+/v22), permissões (`--permission`). |

> As datas acima são as amplamente documentadas pelo projeto. Para a linha do tempo oficial de versões, consulte <https://nodejs.org/en/about/previous-releases>.

## Como funciona

```text
┌──────────────────────────────────────────────────────────┐
│                  Seu código JavaScript                   │
├──────────────────────────────────────────────────────────┤
│        APIs do Node.js (fs, http, crypto, stream...)     │  ← escritas em JS
├──────────────────────────────────────────────────────────┤
│          Bindings C++ (ponte entre JS e o sistema)       │
├───────────────────────────┬──────────────────────────────┤
│            V8             │            libuv             │
│  compila e executa o JS   │  event loop, thread pool,    │
│  (JIT, heap, GC)          │  I/O assíncrono do SO        │
└───────────────────────────┴──────────────────────────────┘
                    Sistema operacional
```

1. **V8** compila JavaScript para código de máquina (compilação JIT), gerencia memória (heap) e faz *garbage collection*. O V8 **não sabe** o que é um arquivo ou um socket.
2. **libuv** fornece o **Event Loop** e abstrai os mecanismos assíncronos de cada sistema operacional (epoll no Linux, kqueue no macOS, IOCP no Windows). Operações que o SO não oferece de forma assíncrona — como boa parte do sistema de arquivos, DNS (`dns.lookup`), compressão e algumas funções de `crypto` — vão para um **thread pool** (4 threads por padrão, configurável com `UV_THREADPOOL_SIZE`).
3. **O seu código roda em uma única thread principal.** Quando você chama `fs.readFile`, o Node delega a leitura e continua executando o restante do script. Quando a leitura termina, o callback entra em uma fila e o Event Loop o executa assim que a pilha de chamadas estiver livre.

### Event Loop em uma frase

> O Event Loop é um laço que, enquanto houver trabalho pendente (timers, sockets abertos, operações em andamento), verifica filas de callbacks prontos e os executa um por vez na thread principal.

As fases (timers → pending callbacks → poll → check → close) e as filas de microtasks são estudadas em profundidade em [Event Loop e concorrência](../../02-arquitetura-assincrona-event-driven/06-event-loop-concorrencia/README.md).

### Single thread ≠ uma coisa de cada vez

Enquanto o banco de dados responde a uma consulta, a thread JavaScript fica livre para tratar outra requisição. Por isso o Node é eficiente em cargas **I/O-bound** (APIs, proxies, gateways, chat). Em compensação, uma tarefa **CPU-bound** longa (por exemplo, um laço que calcula hashes por 2 segundos) **bloqueia todos** os outros clientes durante esse tempo.

## Sintaxe e principais características

| Característica | Navegador | Node.js |
|---|---|---|
| Objeto global | `window` / `globalThis` | `globalThis` (`global` é alias legado) |
| DOM (`document`) | Sim | Não |
| Acesso ao sistema de arquivos | Não (apenas APIs restritas) | Sim (`node:fs`) |
| Sistema de módulos | ES Modules | ES Modules **e** CommonJS |
| Controle de versão do motor | Do usuário | Seu (você escolhe a versão do Node) |
| `fetch`, `URL`, `TextEncoder`, `AbortController` | Sim | Sim (APIs Web padronizadas) |
| `process`, `Buffer`, `require` | Não | Sim |
| Segurança | Sandbox do navegador | Acesso total ao SO com as permissões do usuário |

O último item é crucial: **código Node.js executa com as permissões do usuário do sistema**. Um pacote malicioso pode ler arquivos, enviar dados pela rede ou apagar diretórios. Isso motiva as práticas de segurança de dependências do [Módulo 04](../../04-npm/README.md).

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Informações do runtime: versões do Node/V8/libuv, plataforma, objetos globais. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Ordem de execução síncrona × assíncrona — a primeira intuição do Event Loop. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Bloqueio do Event Loop medido com `perf_hooks` e comparação com I/O assíncrono. |
| [04-ordem-em-commonjs.cjs](examples/04-ordem-em-commonjs.cjs) | Complementar | O mesmo cenário do exemplo 02 em CommonJS — a ordem entre `nextTick` e Promise muda. |

Execute qualquer exemplo com:

```bash
node examples/02-exemplo-intermediario.js
```

## Explicação linha por linha

Trecho central de `02-exemplo-intermediario.js` (um **ES Module**):

```js
console.log('1. início (síncrono)');                 // (a)
setTimeout(() => console.log('5. setTimeout 0'), 0); // (b)
setImmediate(() => console.log('6. setImmediate'));  // (c)
Promise.resolve().then(() => console.log('3. Promise.then (microtask)')); // (d)
process.nextTick(() => console.log('4. process.nextTick'));               // (e)
console.log('2. fim (síncrono)');                    // (f)
```

- **(a)** e **(f)** rodam imediatamente, na ordem em que aparecem: são código síncrono na pilha de chamadas.
- **(b)** agenda um callback na fase de **timers**. "0 ms" significa "no mínimo 1 ms" — não "agora".
- **(c)** agenda um callback na fase **check**, que roda depois da fase de *poll*.
- **(d)** coloca um callback na **fila de microtasks** das Promises.
- **(e)** coloca um callback na **fila de `nextTick`**, uma fila própria do Node.
- Ao terminar o script, as duas filas são esvaziadas antes de o Event Loop começar. **Qual vem primeiro depende do sistema de módulos:**
  - Em **ES Modules**, o código de nível superior é avaliado dentro de um job de Promise, então as microtasks pendentes (3) são drenadas antes de o Node processar a fila de `nextTick` (4).
  - Em **CommonJS**, o Node esvazia `nextTick` **antes** das microtasks de Promise. Veja [04-ordem-em-commonjs.cjs](examples/04-ordem-em-commonjs.cjs).
- Só então o loop roda: timers (5) e check (6).

> Essa diferença é real, verificada no Node 22, e é uma das razões para **não escrever código que dependa da ordem entre `nextTick` e Promises**. Se a ordem importa, encadeie explicitamente.

> ⚠ No módulo principal, a ordem entre `setTimeout(..., 0)` e `setImmediate` **não é garantida** — depende de quanto tempo o processo levou para iniciar. Dentro de um callback de I/O, `setImmediate` sempre vem primeiro. O exemplo demonstra os dois casos.

## Casos de uso reais

- **APIs REST e GraphQL** — grande volume de requisições I/O-bound.
- **BFF (Backend for Frontend)** e **API gateways** — agregam chamadas a vários serviços.
- **Aplicações em tempo real** — chats, notificações, dashboards (WebSockets).
- **Ferramentas de linha de comando** — npm, ESLint, Prettier, Vite, webpack.
- **Streaming e processamento de arquivos** — upload, transcodificação orquestrada, ETL.
- **Funções serverless** — inicialização rápida e baixo consumo de memória.

## Boas práticas

- Use sempre uma versão **LTS** em produção (ver [próxima aula](../02-instalacao-configuracao/README.md)).
- Importe módulos nativos com o prefixo `node:` (`import fs from 'node:fs'`) — deixa explícito que não é um pacote do npm e evita confusão com pacotes homônimos.
- Prefira APIs assíncronas no caminho de uma requisição; APIs `*Sync` são aceitáveis em scripts de inicialização e CLIs.
- Mova trabalho CPU-bound pesado para [Worker Threads](../../03-modulos-principais-nodejs/complementares/child-process-e-worker-threads/README.md) ou para outro serviço.

## Erros comuns e como evitá-los

| Erro | Por que acontece | Como evitar |
|---|---|---|
| Depender da ordem entre `process.nextTick` e `Promise.then` | Ela muda entre CommonJS e ES Modules | Encadear explicitamente (`await`, `.then`) quando a ordem importa |
| Achar que `setTimeout(fn, 0)` executa imediatamente | Timers só rodam quando a pilha esvazia e o loop chega à fase de timers | Entender a ordem: síncrono → nextTick → microtasks → fases do loop |
| Usar `fs.readFileSync` dentro de um handler HTTP | Bloqueia a thread enquanto o disco responde | Usar `fs/promises` |
| Esperar `window` ou `document` | São APIs do navegador | Usar `globalThis`; DOM não existe no Node |
| Considerar o Node "multithread" para o seu código | O thread pool é interno da libuv | Usar `worker_threads` explicitamente quando necessário |

## Vantagens e limitações

**Vantagens**
- Uma linguagem no front e no back; ecossistema npm enorme.
- Excelente desempenho em I/O concorrente com baixo consumo de memória por conexão.
- Inicialização rápida; ótimo para CLIs e serverless.

**Limitações**
- Tarefas CPU-bound bloqueiam o loop se não forem isoladas.
- A qualidade das dependências varia muito; exige curadoria (ver `npm audit`).
- Erros assíncronos mal tratados derrubam o processo (`unhandledRejection` encerra o processo por padrão desde a v15).

## Comparação com alternativas

| Plataforma | Modelo de concorrência | Quando costuma ser preferida |
|---|---|---|
| **Node.js** | Event Loop single-thread + thread pool | APIs I/O-bound, tempo real, ferramentas JS |
| **Deno** | V8 + Rust (Tokio); permissões por padrão; TS nativo | Projetos novos que valorizam segurança por padrão |
| **Bun** | JavaScriptCore + Zig; foco em velocidade | Ferramental rápido; compatibilidade com Node em evolução |
| **Java/Go** | Threads (Java) / goroutines (Go) | CPU-bound, sistemas com muita concorrência paralela real |
| **Python (asyncio)** | Event loop cooperativo | Ecossistema científico/dados com I/O assíncrono |

## Resumo

- Node.js = **V8** (executa JS) + **libuv** (event loop e I/O assíncrono) + **APIs nativas**.
- Seu código roda em **uma thread**; o I/O acontece fora dela e retorna via callbacks enfileirados.
- Ideal para I/O-bound; cuidado com CPU-bound.
- Node não tem DOM, mas tem `fs`, `process`, `Buffer` e acesso total ao sistema — o que exige responsabilidade.

## Checklist de aprendizagem

- [ ] Sei explicar a diferença entre linguagem, runtime e framework.
- [ ] Sei descrever o papel do V8 e da libuv.
- [ ] Sei prever a saída do exemplo intermediário antes de executá-lo.
- [ ] Sei explicar por que um laço síncrono longo prejudica todos os clientes de um servidor.
- [ ] Resolvi os [exercícios](exercises/README.md) sem consultar as soluções.

## Referências oficiais

- [Introduction to Node.js — nodejs.org/learn](https://nodejs.org/en/learn/getting-started/introduction-to-nodejs)
- [Differences between Node.js and the Browser](https://nodejs.org/en/learn/getting-started/differences-between-nodejs-and-the-browser)
- [The V8 JavaScript Engine](https://nodejs.org/en/learn/getting-started/the-v8-javascript-engine)
- [Overview of Blocking vs Non-Blocking](https://nodejs.org/en/learn/asynchronous-work/overview-of-blocking-vs-non-blocking)
- [The Node.js Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Documentação da libuv — Design overview](https://docs.libuv.org/en/v1.x/design.html)
