# Node.js Complete Guide

[![CI](https://github.com/LeooMatheuss/nodejs-complete-guide/actions/workflows/ci.yml/badge.svg)](https://github.com/LeooMatheuss/nodejs-complete-guide/actions/workflows/ci.yml)
![Node.js](https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/express-5.x-000000?logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2024-F7DF1E?logo=javascript&logoColor=black)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

> Repositório de estudos e referência técnica sobre **Node.js** — dos fundamentos do runtime ao Express 5 — com explicações conceituais em português, exemplos executáveis, exercícios progressivos com soluções separadas e projetos práticos testados.

## Sumário

- [Objetivos](#objetivos)
- [Tecnologias](#tecnologias)
- [Pré-requisitos e instalação](#pré-requisitos-e-instalação)
- [Como estudar com este repositório](#como-estudar-com-este-repositório)
- [Estrutura de diretórios](#estrutura-de-diretórios)
- [Índice dos módulos e aulas](#índice-dos-módulos-e-aulas)
- [Projetos práticos](#projetos-práticos)
- [Exercícios](#exercícios)
- [Referências](#referências)
- [Validação e qualidade](#validação-e-qualidade)
- [Progresso dos estudos](#progresso-dos-estudos)
- [Contribuição e licença](#contribuição-e-licença)

## Objetivos

1. **Aprendizado** — estudar Node.js de forma progressiva, dos fundamentos a temas avançados (Event Loop, streams, Worker Threads, segurança).
2. **Referência técnica** — consultar rapidamente como usar um módulo, um padrão ou uma boa prática durante o desenvolvimento.
3. **Portfólio** — demonstrar domínio da plataforma, organização e boas práticas de engenharia.

## Tecnologias

| Tecnologia | Uso |
|---|---|
| **Node.js 22 LTS** | Runtime; quase todo o conteúdo usa apenas módulos nativos |
| **JavaScript moderno (ES Modules)** | Sem TypeScript, de propósito, para focar na linguagem e na plataforma |
| **Express 5** | Única dependência externa (Módulo 05 e projetos 03–04) |
| **`node:test` + `node:assert`** | Testes, sem frameworks de teste |

## Pré-requisitos e instalação

- Node.js **22 LTS** ou superior (há um [`.nvmrc`](.nvmrc)); npm 10+.
- Git.
- Opcional: OpenSSL (exemplo de HTTPS local).

```bash
git clone https://github.com/LeooMatheuss/nodejs-complete-guide.git
cd nodejs-complete-guide
nvm use            # opcional, lê o .nvmrc
npm install        # instala o Express (única dependência)
npm run validate   # roda todas as verificações
```

## Como estudar com este repositório

Cada aula segue o mesmo padrão:

```text
nome-da-aula/
├── README.md        conceito, funcionamento, sintaxe, exemplos explicados linha a linha,
│                    casos de uso, boas práticas, erros comuns, vantagens/limitações,
│                    comparação com alternativas, resumo, checklist e referências oficiais
├── notes.md         espaço para anotações pessoais
├── examples/        exemplos executáveis (básico → intermediário → avançado)
└── exercises/
    ├── README.md    níveis 1 a 4 (o nível 4 é um desafio aberto)
    ├── exercise-NN.js   enunciado + esqueleto + testes automáticos
    └── solutions/       soluções separadas (consulte só depois de tentar!)
```

```bash
node 02-arquitetura-assincrona-event-driven/02-promises/examples/02-exemplo-intermediario.js
node 02-arquitetura-assincrona-event-driven/02-promises/exercises/exercise-01.js
```

Os exemplos de servidores sobem em uma porta aleatória, fazem requisições a si mesmos e encerram; use `--serve` para mantê-los no ar.

## Estrutura de diretórios

```text
nodejs-complete-guide/
├── 01-fundamentos/                          3 aulas
├── 02-arquitetura-assincrona-event-driven/  6 aulas
├── 03-modulos-principais-nodejs/            5 aulas + 6 complementares
├── 04-npm/                                  5 aulas
├── 05-expressjs/                            4 aulas
├── 06-projetos-praticos/                    4 projetos com testes
├── 07-exercicios/                           5 exercícios integradores
├── 08-referencias/                          documentação oficial, artigos, livros, materiais
├── assets/images/
├── scripts/                                 validação automatizada do repositório
├── PROJECT_STATUS.md                        o que está pronto e o que está pendente
└── VALIDATION_REPORT.md                     resultado da última validação
```

## Índice dos módulos e aulas

### [Módulo 01 — Fundamentos](01-fundamentos/README.md)

| Aula | Temas |
|---|---|
| [01 · Introdução ao Node.js](01-fundamentos/01-introducao-nodejs/README.md) | Runtime, V8, libuv, Node × navegador, Event Loop (visão geral) |
| [02 · Instalação e configuração](01-fundamentos/02-instalacao-configuracao/README.md) | LTS, gerenciadores de versão, flags, `.env` nativo |
| [03 · Primeiros passos](01-fundamentos/03-primeiros-passos/README.md) | Scripts, `parseArgs`, variáveis de ambiente, CommonJS × ESM |

### [Módulo 02 — Arquitetura Assíncrona e Event-Driven](02-arquitetura-assincrona-event-driven/README.md)

| Aula | Temas |
|---|---|
| [01 · Callbacks](02-arquitetura-assincrona-event-driven/01-callbacks/README.md) | Error-first, callback hell, Zalgo, `promisify` |
| [02 · Promises](02-arquitetura-assincrona-event-driven/02-promises/README.md) | Estados, encadeamento, `all`/`allSettled`/`race`/`any` |
| [03 · Async/Await](02-arquitetura-assincrona-event-driven/03-async-await/README.md) | Exceções, paralelismo, `AbortController`, `for await` |
| [04 · EventEmitter](02-arquitetura-assincrona-event-driven/04-event-emitter/README.md) | Eventos de domínio, `error`, `events.on`/`once` |
| [05 · HTTP orientado a eventos](02-arquitetura-assincrona-event-driven/05-modulo-http/README.md) | `req`/`res` como streams, concorrência, cancelamento |
| [06 · Event Loop em profundidade](02-arquitetura-assincrona-event-driven/06-event-loop-concorrencia/README.md) | Fases, microtasks × macrotasks, starvation, chunking |

### [Módulo 03 — Módulos Principais](03-modulos-principais-nodejs/README.md)

| Aula | Temas |
|---|---|
| [06 · http](03-modulos-principais-nodejs/06-modulo-http/README.md) | Servidor, cliente, status, cabeçalhos, estáticos |
| [07 · https](03-modulos-principais-nodejs/07-modulo-https/README.md) | TLS, certificados, CAs |
| [08 · path](03-modulos-principais-nodejs/08-modulo-path/README.md) | Caminhos portáveis e seguros |
| [09 · events](03-modulos-principais-nodejs/09-modulo-events/README.md) | Referência da API, `EventTarget` |
| [10 · util](03-modulos-principais-nodejs/10-modulo-util/README.md) | `promisify`, `inspect`, `deprecate` |
| [fs e fs/promises](03-modulos-principais-nodejs/complementares/fs-e-fs-promises/README.md) | Arquivos, escrita atômica |
| [os e process](03-modulos-principais-nodejs/complementares/os-e-process/README.md) | Diagnóstico, sinais, desligamento gracioso |
| [crypto](03-modulos-principais-nodejs/complementares/crypto/README.md) | Hash, HMAC, senhas, AES-GCM |
| [Buffer e stream](03-modulos-principais-nodejs/complementares/buffer-e-stream/README.md) | Bytes, `pipeline`, backpressure |
| [URL e timers](03-modulos-principais-nodejs/complementares/url-e-timers/README.md) | `URL`, timers, debounce/throttle |
| [child_process e worker_threads](03-modulos-principais-nodejs/complementares/child-process-e-worker-threads/README.md) | Processos, IPC, pool de workers |

### [Módulo 04 — NPM](04-npm/README.md)

| Aula | Temas |
|---|---|
| [11 · Inicializando projetos](04-npm/11-inicializando-projeto/README.md) | `package.json`, `exports`, `files` |
| [12 · Instalando dependências](04-npm/12-instalando-dependencias/README.md) | Tipos de dependência, `npm ci`, lockfile |
| [13 · Gerenciando dependências](04-npm/13-gerenciando-dependencias/README.md) | SemVer, `outdated`, `audit`, `overrides` |
| [14 · Scripts npm](04-npm/14-scripts-npm/README.md) | `pre`/`post`, ciclo de vida, `node --run` |
| [15 · Publicando pacotes](04-npm/15-publicando-pacotes/README.md) | `pack`, `version`, `publish`, segurança |

### [Módulo 05 — Express.js](05-expressjs/README.md)

| Aula | Temas |
|---|---|
| [16 · Servidor Express](05-expressjs/16-servidor-express/README.md) | `req`/`res`, configurações, Express 5 |
| [17 · Roteamento e REST](05-expressjs/17-roteamento/README.md) | `Router`, parâmetros, paginação, versionamento |
| [18 · Middlewares](05-expressjs/18-middlewares/README.md) | Auth, validação, erros, CORS, rate limit, segurança |
| [19 · Templates](05-expressjs/19-templates/README.md) | `res.render`, layouts, XSS, formulários |

## Projetos práticos

| Projeto | Descrição |
|---|---|
| [01 · Servidor HTTP nativo](06-projetos-praticos/01-servidor-http/README.md) | Estáticos com streaming e ETag, logs, segurança, shutdown gracioso |
| [02 · API REST sem framework](06-projetos-praticos/02-api-rest/README.md) | Roteador próprio, validação, erros padronizados, paginação |
| [03 · API REST com Express](06-projetos-praticos/03-api-com-express/README.md) | Camadas, API key, CORS, rate limiting, erros centralizados |
| [04 · API com persistência](06-projetos-praticos/04-api-com-persistencia/README.md) | Repositório em arquivo JSON com escrita atômica e fila |

## Exercícios

- Exercícios **por aula**: pasta `exercises/` de cada aula (níveis 1 a 4).
- Exercícios **integradores**: [07-exercicios](07-exercicios/README.md) (fundamentos, assincronismo, módulos, npm, express).

## Referências

[08-referencias](08-referencias/README.md): [documentação oficial](08-referencias/documentacao-oficial.md) · [artigos](08-referencias/artigos.md) · [livros](08-referencias/livros.md) · [materiais complementares](08-referencias/materiais-complementares.md).

## Validação e qualidade

| Comando | Verifica |
|---|---|
| `npm run validate` | Tudo abaixo, em sequência |
| `npm run validate:structure` | Estrutura obrigatória e as 15 seções de cada README de aula |
| `npm run validate:links` | Links relativos e âncoras em todos os Markdown |
| `npm run validate:syntax` | `node --check` em todos os arquivos JavaScript |
| `npm run validate:exercises` | Campos obrigatórios dos enunciados e correspondência exercício ↔ solução |
| `npm run examples` | Executa todos os exemplos e soluções (cada um deve terminar com código 0) |
| `npm test` | Testes dos projetos práticos e dos scripts |
| `npm run validate:external-links` | Links externos (requer internet) |
| `npm run report` | Gera o [VALIDATION_REPORT.md](VALIDATION_REPORT.md) |

O estado detalhado do conteúdo está em [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Progresso dos estudos

> A coluna **Conteúdo** indica o que existe no repositório. A coluna **Status** registra o **meu** progresso de estudo — e só muda quando eu de fato estudar e praticar o módulo.

| Módulo | Conteúdo | Status |
|---|---|---|
| 01 | Fundamentos | Não iniciado |
| 02 | Arquitetura Assíncrona | Não iniciado |
| 03 | Módulos principais | Não iniciado |
| 04 | NPM | Não iniciado |
| 05 | Express.js | Não iniciado |
| 06 | Projetos práticos | Não iniciado |

Legenda sugerida: `Não iniciado` → `Em andamento` → `Concluído` → `Revisado`.

## Contribuição e licença

Sugestões e correções são bem-vindas — veja [CONTRIBUTING.md](CONTRIBUTING.md). Histórico de mudanças em [CHANGELOG.md](CHANGELOG.md).

Distribuído sob a licença [MIT](LICENSE).
