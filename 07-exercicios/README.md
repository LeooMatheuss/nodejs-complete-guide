# 07 — Exercícios integradores

> Exercícios que **combinam** conteúdos de várias aulas. Cada aula já tem seus próprios exercícios progressivos (pasta `exercises/` de cada aula); aqui ficam desafios de consolidação, mais próximos de tarefas reais.

[⬅ Início](../README.md)

## Como usar

1. Leia o enunciado no topo do arquivo `exercise-01.js` da área.
2. Implemente as funções marcadas com `TODO`.
3. Execute o arquivo: os testes no final indicam se você acertou.
4. Só depois compare com `solutions/solution-01.js`.

```bash
node 07-exercicios/assincronismo/exercise-01.js
```

## Áreas

| Área | Exercício | Conteúdos combinados | Nível |
|---|---|---|---|
| [Fundamentos](fundamentos/README.md) | Analisador de texto para CLI | argumentos, ESM, `fs`, códigos de saída | 3–4 |
| [Assincronismo](assincronismo/README.md) | Fila de jobs com concorrência, retry e timeout | Promises, async/await, EventEmitter, AbortSignal | 4 |
| [Módulos](modulos/README.md) | Manifesto de integridade de diretório | `fs`, `path`, `stream`, `crypto` | 4 |
| [NPM](npm/README.md) | Auditor de consistência `package.json` × lockfile | SemVer, dependências, lockfile | 3–4 |
| [Express](express/README.md) | API de notas com autenticação, validação e paginação | Router, middlewares, erros | 4 |

## Exercícios por aula

| Módulo | Aulas |
|---|---|
| 01 — Fundamentos | [01](../01-fundamentos/01-introducao-nodejs/exercises/README.md) · [02](../01-fundamentos/02-instalacao-configuracao/exercises/README.md) · [03](../01-fundamentos/03-primeiros-passos/exercises/README.md) |
| 02 — Assíncrono | [Callbacks](../02-arquitetura-assincrona-event-driven/01-callbacks/exercises/README.md) · [Promises](../02-arquitetura-assincrona-event-driven/02-promises/exercises/README.md) · [async/await](../02-arquitetura-assincrona-event-driven/03-async-await/exercises/README.md) · [EventEmitter](../02-arquitetura-assincrona-event-driven/04-event-emitter/exercises/README.md) · [HTTP](../02-arquitetura-assincrona-event-driven/05-modulo-http/exercises/README.md) · [Event Loop](../02-arquitetura-assincrona-event-driven/06-event-loop-concorrencia/exercises/README.md) |
| 03 — Módulos | [http](../03-modulos-principais-nodejs/06-modulo-http/exercises/README.md) · [https](../03-modulos-principais-nodejs/07-modulo-https/exercises/README.md) · [path](../03-modulos-principais-nodejs/08-modulo-path/exercises/README.md) · [events](../03-modulos-principais-nodejs/09-modulo-events/exercises/README.md) · [util](../03-modulos-principais-nodejs/10-modulo-util/exercises/README.md) · [fs](../03-modulos-principais-nodejs/complementares/fs-e-fs-promises/exercises/README.md) · [os/process](../03-modulos-principais-nodejs/complementares/os-e-process/exercises/README.md) · [crypto](../03-modulos-principais-nodejs/complementares/crypto/exercises/README.md) · [buffer/stream](../03-modulos-principais-nodejs/complementares/buffer-e-stream/exercises/README.md) · [url/timers](../03-modulos-principais-nodejs/complementares/url-e-timers/exercises/README.md) · [child_process/workers](../03-modulos-principais-nodejs/complementares/child-process-e-worker-threads/exercises/README.md) |
| 04 — NPM | [11](../04-npm/11-inicializando-projeto/exercises/README.md) · [12](../04-npm/12-instalando-dependencias/exercises/README.md) · [13](../04-npm/13-gerenciando-dependencias/exercises/README.md) · [14](../04-npm/14-scripts-npm/exercises/README.md) · [15](../04-npm/15-publicando-pacotes/exercises/README.md) |
| 05 — Express | [16](../05-expressjs/16-servidor-express/exercises/README.md) · [17](../05-expressjs/17-roteamento/exercises/README.md) · [18](../05-expressjs/18-middlewares/exercises/README.md) · [19](../05-expressjs/19-templates/exercises/README.md) |

## Níveis

| Nível | Significado |
|---|---|
| 1 — Fundamentos | Aplicar um conceito isolado |
| 2 — Aplicação prática | Usar o conceito em um cenário realista |
| 3 — Resolução de problemas | Combinar conceitos e tratar casos de borda |
| 4 — Desafio real | Problema aberto, próximo de uma tarefa profissional |
