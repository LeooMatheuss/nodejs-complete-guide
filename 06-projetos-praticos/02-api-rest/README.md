# Projeto 02 — API REST sem framework

> API de **tarefas** (CRUD) usando apenas `node:http`: roteador próprio com parâmetros e 405, leitura segura de JSON, validação, erros padronizados, filtros, busca, ordenação e paginação — com arquitetura em camadas pronta para trocar o armazenamento.

[⬅ Projeto anterior](../01-servidor-http/README.md) · [Projetos práticos](../README.md) · [Próximo projeto ➡](../03-api-com-express/README.md)

## Objetivos

Entender **o que um framework faz por você** construindo, de forma organizada, as peças de uma API REST: roteamento, parse de corpo, validação, erros e respostas consistentes.

## Requisitos

| # | Requisito |
|---|---|
| R1 | `GET /tasks` com `status`, `q` (busca no título), `sort` (`createdAt`, `updatedAt`, `dueDate`, `title`, com `-` para decrescente), `page` e `limit` (máx. 100) |
| R2 | `POST /tasks` → 201 + `Location` |
| R3 | `GET /tasks/:id`, `PATCH /tasks/:id`, `DELETE /tasks/:id` (204) |
| R4 | Validação com 422 e lista de detalhes por campo; campos desconhecidos rejeitados |
| R5 | 400 (JSON malformado / query inválida), 413 (corpo > 100 KB), 415 (content-type) |
| R6 | 404 para rotas e recursos inexistentes; 405 com `Allow` |
| R7 | Formato de erro único: `{ error: { code, message, details?, requestId } }` |
| R8 | `x-request-id` propagado ou gerado; erros 5xx registrados sem vazar detalhes |

### Modelo

```json
{
  "id": "uuid",
  "title": "texto (3–120)",
  "description": "texto (≤ 2000) | null",
  "status": "todo | doing | done",
  "dueDate": "AAAA-MM-DD | null",
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601"
}
```

## Arquitetura

```text
src/
├── http/                      infraestrutura HTTP reutilizável
│   ├── router.js              Router: métodos, :params, 404/405
│   ├── body.js                readJson: content-type, limite, parse
│   ├── errors.js              HttpError + atalhos (400, 404, 422)
│   └── respond.js             sendJson / sendError (formato único)
├── tasks/                     domínio "tarefas"
│   ├── task-validation.js     regras puras (validateTask, parseListQuery)
│   ├── task-repository.js     InMemoryTaskRepository (interface assíncrona)
│   └── task-routes.js         handlers: HTTP ⇄ validação ⇄ repositório
├── app.js                     composição + tratamento central de erros
└── server.js                  listen, timeouts, sinais
```

**Fluxo:** `server` → `app` (request id, try/catch) → `router.match` → handler → `validate*` → `repository` → `sendJson`. Qualquer `throw` vira resposta de erro em `app.js`.

## Instalação e execução

Sem dependências externas.

```bash
cd 06-projetos-praticos/02-api-rest
npm start
```

```bash
curl -i -X POST http://127.0.0.1:3000/tasks -H "content-type: application/json" -d '{"title":"Estudar streams","dueDate":"2026-12-01"}'
```

```bash
curl -s "http://127.0.0.1:3000/tasks?status=todo&sort=-createdAt&limit=10"
```

## Testes

```bash
npm test
```

Cobrem o fluxo CRUD, validação, erros de protocolo (400/413/415), filtros/busca/ordenação/paginação, 404/405 e request id.

## Decisões técnicas

| Decisão | Motivo | Quando seria inadequada |
|---|---|---|
| Roteador próprio por regex | Didático; poucas rotas | Muitas rotas/alto desempenho: roteadores em árvore (find-my-way) |
| Repositório com interface `async` | Trocar memória por banco sem mudar as rotas (projeto 04) | — |
| Validação manual | Mostrar as regras explicitamente | Esquemas grandes: zod/ajv + geração de documentação |
| `PATCH` sem `PUT` | O caso de uso é alteração parcial | Se clientes precisarem substituir o recurso inteiro |
| Ordenação por lista de permissões | Evita acesso a campos arbitrários | — |

## Limitações conhecidas

- Dados em memória: perdidos ao reiniciar (resolvido no [projeto 04](../04-api-com-persistencia/README.md)).
- Sem autenticação, CORS nem rate limiting (adicionados no [projeto 03](../03-api-com-express/README.md)).
- Busca simples por substring (sem normalização de acentos).

## Conceitos aplicados

[Módulo http](../../03-modulos-principais-nodejs/06-modulo-http/README.md) · [HTTP orientado a eventos](../../02-arquitetura-assincrona-event-driven/05-modulo-http/README.md) · [async/await](../../02-arquitetura-assincrona-event-driven/03-async-await/README.md) · [URL](../../03-modulos-principais-nodejs/complementares/url-e-timers/README.md) · [crypto (randomUUID)](../../03-modulos-principais-nodejs/complementares/crypto/README.md)
