# 17 — Roteamento, métodos HTTP, parâmetros e estruturação de APIs REST

> Como o Express associa requisições a handlers: métodos HTTP, caminhos, parâmetros de rota, query strings, `express.Router`, `app.route`, `router.param`, rotas aninhadas e convenções REST (recursos, status, paginação, versionamento).

[⬅ Aula anterior](../16-servidor-express/README.md) · [Módulo 05](../README.md) · [Próxima aula ➡](../18-middlewares/README.md)

## Objetivos de aprendizagem

- Definir rotas para GET, POST, PUT, PATCH e DELETE com a semântica correta.
- Usar parâmetros de rota, parâmetros opcionais, curingas e query strings.
- Modularizar com `express.Router()` e montar routers em prefixos (`/api/v1/users`).
- Usar `router.param` para carregar recursos e `mergeParams` para rotas aninhadas.
- Projetar uma API REST consistente: nomes de recursos, status, paginação, filtros e erros.

## Pré-requisitos

- [Servidor Express](../16-servidor-express/README.md).

## Introdução conceitual

**REST** organiza a API em torno de **recursos** (substantivos) manipulados por **métodos HTTP** (verbos):

| Método | Ação | Idempotente? | Seguro? | Resposta típica |
|---|---|---|---|---|
| `GET /orders` | Listar | Sim | Sim | 200 + lista paginada |
| `GET /orders/42` | Detalhar | Sim | Sim | 200 / 404 |
| `POST /orders` | Criar | **Não** | Não | 201 + `Location: /orders/43` |
| `PUT /orders/42` | Substituir por completo | Sim | Não | 200 / 204 |
| `PATCH /orders/42` | Alterar parcialmente | Não necessariamente | Não | 200 |
| `DELETE /orders/42` | Remover | Sim | Não | 204 |

*Idempotente*: repetir a requisição produz o mesmo estado final (importante para retries). *Seguro*: não altera estado.

## Como funciona

O Express mantém uma **pilha** de camadas (middlewares e rotas) **na ordem de registro**. Para cada requisição, percorre a pilha e executa a primeira camada cujo método e caminho combinam; o handler pode responder ou chamar `next()` para continuar.

### Sintaxe de caminhos (Express 5 / path-to-regexp 8)

| Padrão | Combina com | `req.params` |
|---|---|---|
| `/users/:id` | `/users/42` | `{ id: '42' }` |
| `/users/:id/orders/:orderId` | `/users/1/orders/9` | `{ id, orderId }` |
| `/files{/:name}` | `/files` e `/files/a` | `{ name? }` |
| `/report{.:format}` | `/report`, `/report.csv` | `{ format? }` |
| `/assets/*path` | `/assets/css/site.css` | `{ path: ['css', 'site.css'] }` |

> Expressões regulares dentro da string (`/:id(\\d+)`) **não são mais suportadas** no Express 5. Valide o formato no handler, com `router.param` ou com middleware de validação.

### Query strings

`req.query` é interpretado com o parser "simple" por padrão no Express 5 (`?tag=a&tag=b` → `{ tag: ['a', 'b'] }`; sem objetos aninhados `a[b]=c`). **Todo valor é string ou array de strings**: converta e valide.

## Sintaxe e principais características

```js
import { Router } from 'express';

const users = Router();

users.param('id', async (req, res, next, id) => {   // roda para toda rota com :id
  req.user = await repo.find(id);
  if (!req.user) return res.status(404).json({ error: 'usuário não encontrado' });
  next();
});

users.route('/')
  .get(listUsers)
  .post(createUser);

users.route('/:id')
  .get((req, res) => res.json(req.user))
  .patch(updateUser)
  .delete(deleteUser);

app.use('/api/v1/users', users);
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Métodos HTTP, parâmetros de rota, opcionais, curingas e query strings (com conversão). |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | CRUD REST de produtos com `Router`, `app.route`, `router.param`, 201 + `Location`, 204, 405 com `Allow`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Rotas aninhadas (`/users/:userId/orders`) com `mergeParams`, paginação com metadados e links, filtros e ordenação seguros, versionamento `/api/v1`. |

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
const orders = Router({ mergeParams: true });               // 1
orders.get('/', (req, res) => {
  const { page, limit, offset } = parsePagination(req.query); // 2
  const sort = SORTABLE.has(req.query.sort) ? req.query.sort : 'createdAt'; // 3
  ...
});
users.use('/:userId/orders', orders);                       // 4
```

1. Sem `mergeParams`, o router filho **não enxerga** `:userId` definido no caminho de montagem do pai.
2. Paginação centralizada em uma função: valores padrão, limites máximos e conversão de string para número.
3. **Lista de permissões** para ordenação: nunca repasse `req.query.sort` diretamente para um banco (injeção) ou para acessar propriedades arbitrárias.
4. Montagem do router filho: `/users/7/orders` → `orders` com `req.params.userId === '7'`.

## Casos de uso reais

- APIs de e-commerce (produtos, pedidos, itens do pedido).
- Versionar a API (`/api/v1`, `/api/v2`) mantendo clientes antigos funcionando.
- Separar rotas por domínio em arquivos (`routes/users.js`, `routes/orders.js`).

## Boas práticas

- Recursos no **plural** e substantivos (`/orders`), sem verbos (`/getOrders` ✖).
- Use status corretos (201 + `Location`, 204, 404, 409 para conflito, 422 para validação).
- Pagine **todas** as listas; limite o `limit` máximo.
- Respostas de erro com formato consistente (ex.: `{ error: { code, message, details } }` ou RFC 9457 *Problem Details*).
- Rotas mais específicas antes das genéricas.
- Valide `params` e `query` como qualquer entrada externa.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Registrar `/users/:id` antes de `/users/me` | `me` é tratado como id | Rota específica primeiro |
| Esquecer `mergeParams` | `req.params.userId` undefined no router filho | `Router({ mergeParams: true })` |
| Usar `req.query.page` como número | `'2' + 1 === '21'` | Converter e validar |
| `GET` que altera dados | Crawlers/prefetch alteram estado | Use POST/PATCH/DELETE |
| Responder 200 com `{ error }` | Clientes e monitoramento não detectam falha | Status HTTP adequado |
| Regex na rota (`/:id(\\d+)`) | Erro no Express 5 | Validar no handler/`router.param` |

## Vantagens e limitações

**Vantagens:** roteamento expressivo e modular; `Router` facilita organizar por domínio.

**Limitações:** ordem de registro importa (fácil criar bugs); sem validação nem documentação automática (OpenAPI) — exige bibliotecas complementares.

## Comparação com alternativas

| Estilo | Quando |
|---|---|
| REST | APIs públicas, CRUD, cache HTTP |
| GraphQL | Clientes com necessidades de dados muito variadas |
| RPC (tRPC, gRPC) | Comunicação entre serviços com contrato forte |

## Resumo

- Rotas = método + caminho → handler; a pilha é percorrida na ordem.
- `Router` modulariza; `router.param` carrega recursos; `mergeParams` para aninhar.
- REST: recursos no plural, métodos com semântica correta, status adequados, listas paginadas.

## Checklist de aprendizagem

- [ ] Implementei um CRUD com os status corretos.
- [ ] Modularizei rotas com `Router` e montei em `/api/v1`.
- [ ] Criei rotas aninhadas com `mergeParams`.
- [ ] Paginei e ordenei listas com validação.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Express — Routing](https://expressjs.com/en/guide/routing.html)
- [Express 5 — `express.Router`](https://expressjs.com/en/5x/api.html#router)
- [Migrating to Express 5 — path route matching](https://expressjs.com/en/guide/migrating-5.html#path-syntax)
- [MDN — HTTP request methods](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods)
- [RFC 9110 — HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110)
- [RFC 9457 — Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457)
