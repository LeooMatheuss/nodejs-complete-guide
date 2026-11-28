# 16 — Introdução ao Express e criação de servidores

> O que o Express acrescenta ao módulo `http`, como criar e configurar uma aplicação, os objetos `req`/`res` estendidos, as mudanças do **Express 5** e como estruturar `app` × `server` para facilitar testes e desligamento gracioso.

[⬅ Módulo 05](../README.md) · [Próxima aula ➡](../17-roteamento/README.md)

## Objetivos de aprendizagem

- Explicar o papel do Express sobre `node:http`.
- Criar uma aplicação, registrar rotas e iniciar o servidor.
- Usar os principais métodos de `req` (`params`, `query`, `body`, `get`, `ip`) e `res` (`status`, `json`, `send`, `set`, `redirect`, `sendStatus`).
- Configurar a aplicação (`app.set`, `trust proxy`, `x-powered-by`).
- Separar a criação do `app` da inicialização do servidor (testabilidade).
- Conhecer as principais diferenças entre Express 4 e 5.

## Pré-requisitos

- [Módulo `http`](../../03-modulos-principais-nodejs/06-modulo-http/README.md) e [NPM](../../04-npm/README.md).

## Introdução conceitual

**Express** é um framework web minimalista. Ele não substitui o `node:http` — usa-o por baixo — e adiciona:

1. **Roteamento** por método e caminho, com parâmetros (`/users/:id`).
2. **Middlewares**: funções encadeadas que processam a requisição (parse de corpo, autenticação, logs).
3. **Helpers** em `req` e `res` (`res.json`, `req.query`, `res.status`...).
4. **Tratamento de erros** centralizado.

`app` é, ele mesmo, uma função `(req, res)` compatível com `http.createServer(app)`.

### Express 5 (atual)

O Express 5.0 foi lançado em 2024 após um longo ciclo; a linha 5.x é a recomendada para projetos novos. Principais mudanças em relação à 4:

| Tema | Express 4 | Express 5 |
|---|---|---|
| Erros em handlers `async` | Precisava de `try/catch` + `next(err)` | Promises rejeitadas vão **automaticamente** para o tratador de erros |
| Curinga de rota | `'*'` | Curinga nomeado: `'/*splat'`; parâmetro opcional: `'/:file{.:ext}'` |
| `req.body` sem parser | `{}` | `undefined` |
| `express.urlencoded` | `extended: true` padrão | `extended: false` padrão |
| Métodos removidos | `app.del`, `res.sendfile`, `req.param()` | Use `app.delete`, `res.sendFile`, `req.params/query/body` |
| `res.status(código inválido)` | Aceitava | Lança erro |
| Node mínimo | 0.10 | 18 |

> Referência completa: [Migrating to Express 5](https://expressjs.com/en/guide/migrating-5.html).

## Como funciona

```text
http.Server ──"request"──▶ app(req, res)
                             │
                             ├─ middleware 1 (ex.: express.json)
                             ├─ middleware 2 (ex.: logger)
                             ├─ rota GET /users/:id  → handler → res.json(...)
                             └─ (nenhuma rota) → 404 padrão / middleware de erro
```

## Sintaxe e principais características

```js
import express from 'express';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');               // não anunciar a tecnologia usada
  app.use(express.json({ limit: '100kb' })); // parse de JSON com limite
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  return app;
}

// server.js — só inicialização
const server = createApp().listen(process.env.PORT ?? 3000);
```

| `req` | `res` |
|---|---|
| `req.params` (rota), `req.query` (query string), `req.body` (com parser) | `res.status(201).json(obj)` |
| `req.get('content-type')`, `req.headers` | `res.set('x-request-id', id)` |
| `req.ip`, `req.ips` (com `trust proxy`) | `res.send(texto \| Buffer)`, `res.sendStatus(204)` |
| `req.method`, `req.path`, `req.originalUrl` | `res.redirect(301, '/novo')` |
| `req.is('json')`, `req.accepts('html')` | `res.sendFile(caminhoAbsoluto)`, `res.download()` |

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Primeira aplicação: rotas GET/POST, `req.params/query/body`, `res.status().json()`. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | `createApp()` separado do `listen`, configurações (`x-powered-by`, `trust proxy`, `json spaces`), 404 e erro padrão. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Express 5: erros `async` automáticos, curinga `/*splat`, desligamento gracioso e comparação com `node:http`. |

Os exemplos sobem em porta aleatória, fazem requisições a si mesmos e encerram. Com `--serve`, ficam no ar na porta 3000.

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
app.get('/users/:id', async (req, res) => {          // 1
  const user = await findUser(req.params.id);       // 2
  if (!user) return res.status(404).json({ error: 'não encontrado' }); // 3
  res.json(user);
});

app.use((err, req, res, next) => {                   // 4
  res.status(err.status ?? 500).json({ error: err.expose ? err.message : 'erro interno' });
});
```

1. Handler `async`: no Express 5 é seguro, porque o roteador observa a Promise retornada.
2. Se `findUser` rejeitar, o Express 5 chama `next(err)` automaticamente.
3. `return` evita continuar e enviar duas respostas.
4. Middleware de erro: **4 parâmetros** (é a aridade que o identifica). Não expõe mensagens internas ao cliente.

## Casos de uso reais

- APIs REST/JSON para aplicações web e mobile.
- BFFs que agregam serviços.
- Sites renderizados no servidor (ver [templates](../19-templates/README.md)).
- Webhooks e integrações.

## Boas práticas

- `createApp()` sem `listen` → testes com porta aleatória e sem efeitos colaterais.
- `app.disable('x-powered-by')`, limites de corpo e cabeçalhos de segurança desde o início.
- Configure `trust proxy` **somente** se estiver atrás de um proxy confiável (afeta `req.ip` e `req.protocol`).
- Em produção: `NODE_ENV=production` (o Express e várias bibliotecas otimizam comportamentos com ele).
- Centralize tratamento de erros e não vaze stack traces.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| `req.body` undefined | Esqueceu `express.json()` (ou content-type errado) | Registrar o parser antes das rotas |
| "Cannot set headers after they are sent" | Duas respostas na mesma requisição | `return res...` |
| Rota `'*'` (sintaxe do Express 4) | Erro de sintaxe de caminho no Express 5 | `'/*splat'` ou `app.use` sem caminho |
| `trust proxy: true` sem proxy | Cliente falsifica `X-Forwarded-For` (afeta rate limit, logs) | Configurar o número de saltos/IPs confiáveis |
| `listen` dentro do módulo do app | Testes abrem portas fixas e conflitam | Separar `app.js` de `server.js` |

## Vantagens e limitações

**Vantagens:** simples, estável, enorme ecossistema de middlewares, documentação e comunidade.

**Limitações:** minimalista (validação, ORM, estrutura de pastas ficam por sua conta); desempenho bruto inferior a Fastify; sem tipagem/validação de schema embutida.

## Comparação com alternativas

| Framework | Destaque |
|---|---|
| **Express** | Padrão de facto, minimalista |
| **Fastify** | Desempenho, validação e serialização por JSON Schema, plugins encapsulados |
| **Koa** | Do mesmo time original do Express; middlewares `async` em "cebola" |
| **Hono** | Leve, multi-runtime (Node, Deno, Bun, edge) |
| **NestJS** | Estrutura opinativa (módulos, DI), TypeScript; usa Express ou Fastify por baixo |
| **`node:http`** | Sem dependências; tudo manual |

## Resumo

- Express = `http` + roteamento + middlewares + helpers.
- Separe `createApp()` do `listen()`.
- Express 5: erros async automáticos, nova sintaxe de curinga, `req.body` indefinido sem parser.

## Checklist de aprendizagem

- [ ] Criei uma aplicação com rotas GET e POST e respostas JSON.
- [ ] Sei usar `req.params`, `req.query` e `req.body`.
- [ ] Separei app e servidor e testei com porta aleatória.
- [ ] Conheço as mudanças do Express 5 que afetam código da versão 4.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Express — Hello world](https://expressjs.com/en/starter/hello-world.html)
- [Express 5.x — API Reference](https://expressjs.com/en/5x/api.html)
- [Migrating to Express 5](https://expressjs.com/en/guide/migrating-5.html)
- [Express behind proxies (`trust proxy`)](https://expressjs.com/en/guide/behind-proxies.html)
- [Production best practices: security](https://expressjs.com/en/advanced/best-practice-security.html)
