# Projeto 03 — API REST com Express

> A API de tarefas do [projeto 02](../02-api-rest/README.md) reescrita com **Express 5**, agora em camadas (rotas → serviço → repositório) e com os middlewares de uma API de produção: request id e logs, cabeçalhos de segurança, CORS, rate limiting, autenticação por API key, validação e erros centralizados.

[⬅ Projeto anterior](../02-api-rest/README.md) · [Projetos práticos](../README.md) · [Próximo projeto ➡](../04-api-com-persistencia/README.md)

## Objetivos

- Comparar o esforço de construir a mesma API com e sem framework.
- Separar responsabilidades: HTTP (rotas/middlewares), negócio (serviço) e dados (repositório).
- Aplicar segurança desde o início, com configuração validada por ambiente.

## Requisitos

| # | Requisito |
|---|---|
| R1 | Endpoints em `/api/v1/tasks`: `GET /`, `POST /`, `GET /:id`, `PATCH /:id`, `DELETE /:id` |
| R2 | Leitura pública; escrita exige `Authorization: Bearer <API_KEY>` (comparação em tempo constante) |
| R3 | Regra de negócio: ao entrar em `done` registra `completedAt`; ao sair, limpa |
| R4 | Filtros (`status`, `q`), ordenação por lista de permissões, paginação (`page`, `limit` ≤ 100) |
| R5 | Validação: 422 com detalhes; 400 para query inválida/JSON malformado; 404 para id malformado |
| R6 | CORS somente para `CORS_ORIGINS`, com preflight |
| R7 | Rate limiting por IP (`RATE_LIMIT_PER_MINUTE`) com `RateLimit-*` e `Retry-After` |
| R8 | Cabeçalhos de segurança, sem `X-Powered-By`; `x-request-id`; log JSON por requisição |
| R9 | Configuração validada na inicialização (falha rápida) |

## Arquitetura

```text
src/
├── config.js                     loadConfig(env) → objeto congelado e validado
├── app.js                        createApp({ config, repository, logger, now })
├── server.js                     listen + timeouts + sinais
├── middlewares/
│   ├── request-context.js        request id + log estruturado
│   ├── security.js               securityHeaders, cors, rateLimit
│   ├── auth.js                   requireApiKey (Bearer, timingSafeEqual)
│   ├── validate.js               validate(location, parser) → req.valid
│   └── errors.js                 AppError, notFoundHandler, errorHandler
├── validation/task-schemas.js    parseCreateTask, parseUpdateTask, parseTaskId, parseListQuery
├── services/task-service.js      TaskService (regras de negócio)
├── routes/task-routes.js         Router: HTTP ⇄ serviço
└── repositories/
    └── memory-task-repository.js MemoryTaskRepository (list/findById/insert/replace/delete)
```

```text
requisição → requestContext → securityHeaders → cors → rateLimit → express.json
           → /api/v1/tasks → [requireApiKey] → validate → rota → TaskService → Repository
           → (erro em qualquer ponto) → errorHandler → { error: { code, message, details?, requestId } }
```

**Dependências apontam para dentro:** rotas conhecem o serviço; o serviço conhece só a *interface* do repositório; nenhum dos dois conhece Express além das rotas. Por isso o [projeto 04](../04-api-com-persistencia/README.md) troca o repositório sem alterar rotas nem serviço.

## Instalação e execução

O Express é a única dependência. Ele já está instalado se você rodou `npm install` na raiz do repositório (o Node encontra `node_modules` subindo diretórios). Para usar o projeto isoladamente:

```bash
cd 06-projetos-praticos/03-api-com-express
npm install
cp .env.example .env      # ajuste API_KEYS com uma chave forte
npm start
```

```bash
curl -i -X POST http://127.0.0.1:3000/api/v1/tasks \
  -H "authorization: Bearer troque-esta-chave-de-desenvolvimento" \
  -H "content-type: application/json" \
  -d '{"title":"Revisar middlewares"}'
```

```bash
curl -s "http://127.0.0.1:3000/api/v1/tasks?status=todo&sort=-createdAt"
```

## Testes

```bash
npm test
```

Cobrem CRUD e regras de negócio, filtros e paginação, autenticação, CORS e preflight, cabeçalhos de segurança, request id, rate limit, formato de erros e validação de configuração.

## Decisões técnicas

| Decisão | Motivo | Quando seria inadequada |
|---|---|---|
| Camadas rotas/serviço/repositório | Testabilidade e troca de armazenamento | APIs minúsculas: pode ser excesso de estrutura |
| API key para escrita | Simples e adequada para integrações máquina-a-máquina | Usuários finais: OAuth 2/OIDC, sessões ou JWT com expiração |
| Middlewares de segurança próprios | Didático, sem dependências | Produção: `helmet`, `cors`, `express-rate-limit` + Redis |
| Rate limit em memória | Uma instância | Várias réplicas: store compartilhado |
| `query parser: simple` | Evita objetos aninhados inesperados em `req.query` | Se precisar de `filtro[campo]=x`, use parser estendido com validação |
| Injeção de `now` e `logger` | Testes determinísticos e silenciosos | — |

## Limitações conhecidas

- Dados em memória (persistência no projeto 04).
- Sem documentação OpenAPI (sugerida como desafio no [Módulo 05](../../05-expressjs/17-roteamento/exercises/README.md)).
- Busca simples por substring.

## Conceitos aplicados

[Servidor Express](../../05-expressjs/16-servidor-express/README.md) · [Roteamento](../../05-expressjs/17-roteamento/README.md) · [Middlewares](../../05-expressjs/18-middlewares/README.md) · [crypto](../../03-modulos-principais-nodejs/complementares/crypto/README.md) · [Variáveis de ambiente](../../01-fundamentos/03-primeiros-passos/README.md)
