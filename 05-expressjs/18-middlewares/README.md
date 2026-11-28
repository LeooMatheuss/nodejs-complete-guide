# 18 — Middlewares: autenticação, validação, erros centralizados, CORS, rate limiting e segurança

> O coração do Express. Como middlewares formam um *pipeline*, a ordem em que rodam, e como implementar — com recursos nativos — os middlewares essenciais de uma API de produção: request id e logs, autenticação, autorização, validação de dados, tratamento centralizado de erros, CORS, rate limiting e cabeçalhos de segurança.

[⬅ Aula anterior](../17-roteamento/README.md) · [Módulo 05](../README.md) · [Próxima aula ➡](../19-templates/README.md)

## Objetivos de aprendizagem

- Escrever middlewares `(req, res, next)` e middlewares de erro `(err, req, res, next)`.
- Entender ordem de execução, `next()`, `next(err)`, `next('route')` e encerramento do ciclo.
- Implementar autenticação por token (Bearer) e autorização por papéis.
- Validar `body`, `params` e `query` com esquemas declarativos.
- Centralizar o tratamento de erros com uma classe `AppError` e respostas padronizadas.
- Implementar CORS, rate limiting e cabeçalhos de segurança — e saber quando usar `cors`, `express-rate-limit` e `helmet`.

## Pré-requisitos

- [Roteamento](../17-roteamento/README.md) e [crypto](../../03-modulos-principais-nodejs/complementares/crypto/README.md) (HMAC, `timingSafeEqual`).

## Introdução conceitual

Um **middleware** é uma função que recebe a requisição, pode **ler/alterar** `req` e `res`, e então **encerra** a resposta ou **passa adiante** com `next()`. Uma aplicação Express é uma sequência de middlewares — as rotas são apenas middlewares com filtro de método e caminho.

```text
requisição ─▶ requestId ─▶ logger ─▶ securityHeaders ─▶ cors ─▶ rateLimit ─▶ json ─▶ auth ─▶ validate ─▶ handler ─▶ resposta
                                                                         │                       │
                                                                         └──────── next(err) ────┴──▶ errorHandler ─▶ resposta de erro
```

## Como funciona

| Chamada | Efeito |
|---|---|
| `next()` | Vai para o próximo middleware/rota que combina |
| `next(err)` | Pula tudo até o próximo **middleware de erro** |
| `next('route')` | Pula os handlers restantes **desta rota** |
| `next('router')` | Sai do router atual |
| Responder (`res.json`, `res.end`...) | Encerra o ciclo — não chame `next()` depois |
| Nada | A requisição fica **pendurada** até o timeout (bug!) |

No Express 5, um middleware `async` que **rejeita** equivale a `next(err)`.

### Tipos

| Tipo | Exemplo |
|---|---|
| Nível de aplicação | `app.use(logger)` |
| Nível de router | `router.use(requireAuth)` |
| Por rota | `app.post('/orders', requireAuth, validate(schema), handler)` |
| Embutidos | `express.json()`, `express.urlencoded()`, `express.static()`, `express.text()`, `express.raw()` |
| De terceiros | `cors`, `helmet`, `express-rate-limit`, `morgan`, `compression` |
| De erro | `app.use((err, req, res, next) => ...)` — sempre **por último** |

### Segurança: CORS, rate limiting e cabeçalhos

- **CORS** não é um mecanismo de proteção do servidor: é o **navegador** que decide se o JavaScript de *outra origem* pode ler a resposta. O servidor declara quem pode (`Access-Control-Allow-Origin`). Requisições "não simples" (ex.: `PUT`, `Content-Type: application/json`, cabeçalho `Authorization`) passam antes por um *preflight* `OPTIONS`.
- **Rate limiting** limita requisições por cliente em uma janela de tempo (protege contra força bruta e abuso). Em memória funciona para **uma instância**; com várias réplicas, use um armazenamento compartilhado (Redis).
- **Cabeçalhos de segurança** (`Content-Security-Policy`, `X-Content-Type-Options`, `Strict-Transport-Security`, `Referrer-Policy`...) reduzem a superfície de ataques no navegador.

## Sintaxe e principais características

```js
// Middleware comum
function requestId(req, res, next) {
  req.id = req.get('x-request-id') ?? randomUUID();
  res.set('x-request-id', req.id);
  next();
}

// Middleware configurável (fábrica)
const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user?.role) ? next() : next(new AppError(403, 'FORBIDDEN', 'permissão insuficiente'));

// Middleware de erro (4 parâmetros)
app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  res.status(status).json({ error: { code: err.code ?? 'INTERNAL', message: status < 500 ? err.message : 'erro interno', requestId: req.id } });
});
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Ordem de execução, `next()`, request id, logger com duração (`res.on('finish')`), middleware por rota. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Autenticação Bearer (token assinado com HMAC), autorização por papel, validação por esquema e erros centralizados com `AppError`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | CORS com lista de origens e preflight, rate limiting (janela fixa) com cabeçalhos `RateLimit-*`/`Retry-After` e cabeçalhos de segurança. |
| [middlewares/](examples/middlewares/) | Apoio | Implementações reutilizáveis: `errors.js`, `auth.js`, `validate.js`, `security.js`. |

> As implementações próprias têm finalidade **didática** e cobrem os casos principais. Em produção, prefira bibliotecas mantidas e auditadas (`helmet`, `cors`, `express-rate-limit`, `zod`/`ajv`, `jose` para JWT), entendendo o que elas fazem — que é exatamente o que esta aula mostra.

## Explicação linha por linha

Trecho de [middlewares/auth.js](examples/middlewares/auth.js):

```js
export function authenticate({ secret }) {
  return (req, res, next) => {
    const header = req.get('authorization') ?? '';
    const [scheme, token] = header.split(' ');                         // 1
    if (scheme !== 'Bearer' || !token) return next(new AppError(401, 'UNAUTHENTICATED', 'token ausente')); // 2
    const payload = verifyToken(token, secret);                        // 3
    if (!payload) return next(new AppError(401, 'UNAUTHENTICATED', 'token inválido ou expirado'));
    req.user = { id: payload.sub, role: payload.role };                // 4
    next();                                                            // 5
  };
}
```

1. Formato padrão: `Authorization: Bearer <token>`.
2. **401** = "não sei quem você é". (403 = "sei quem você é, mas não pode".) O erro vai para o tratador central via `next(err)`.
3. `verifyToken` confere a assinatura HMAC com `timingSafeEqual` e a expiração.
4. Só os dados necessários vão para `req.user`, para os próximos middlewares.
5. Autenticado: segue o pipeline.

## Casos de uso reais

- Pipeline padrão de uma API: request id → logs → segurança → CORS → limites → parse → autenticação → validação → handler → erros.
- Proteger rotas administrativas com `requireRole('admin')`.
- Limitar tentativas de login (`/auth/login`) mais agressivamente que o resto da API.
- Liberar CORS apenas para o front-end oficial.

## Boas práticas

- Ordem importa: segurança, CORS e rate limit **antes** do parse de corpo e das rotas.
- Sempre `return next(...)`/`return res...` para não continuar após responder.
- Um único tratador de erros, com formato consistente e sem vazar detalhes internos; logue o erro completo com o request id.
- Valide **toda** entrada; responda 422 (ou 400) com detalhes úteis por campo.
- Nunca use `Access-Control-Allow-Origin: *` junto com credenciais (o navegador recusa) — e não reflita qualquer `Origin` recebido.
- Rate limit por IP exige `trust proxy` corretamente configurado atrás de proxy.
- Tokens: prefira bibliotecas que implementam JWT corretamente (`jose`); defina expiração curta.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Middleware que não chama `next()` nem responde | Requisição pendurada | Garanta um dos dois em todos os caminhos |
| Middleware de erro com 3 parâmetros | Não é tratado como de erro | Sempre 4 parâmetros |
| Middleware de erro antes das rotas | Nunca recebe os erros | Registre por último |
| Comparar tokens com `===` | Timing attack | `timingSafeEqual` |
| CORS refletindo qualquer origem com credenciais | Qualquer site lê dados do usuário logado | Lista de permissões |
| Rate limit em memória com várias réplicas | Cada réplica conta separado | Store compartilhado (Redis) |
| Enviar `err.stack` ao cliente | Vazamento de informações internas | Logar no servidor, responder genericamente |

## Vantagens e limitações

**Vantagens:** composição simples e poderosa; reutilização; cada responsabilidade em uma função.

**Limitações:** dependência implícita de ordem; `req` vira um "saco" de propriedades (`req.user`, `req.id`) sem tipagem; fácil esquecer `next`.

## Comparação com alternativas

| Necessidade | Implementação própria (esta aula) | Biblioteca |
|---|---|---|
| Cabeçalhos de segurança | `securityHeaders()` | `helmet` |
| CORS | `cors({ origins })` | `cors` |
| Rate limiting | `rateLimit()` em memória | `express-rate-limit` (+ `rate-limit-redis`) |
| Validação | `validate(schema)` | `zod`, `ajv`, `express-validator`, `celebrate` |
| JWT | Token HMAC simplificado | `jose` |
| Logs | `logger()` | `pino-http`, `morgan` |

## Resumo

- Middleware = `(req, res, next)`; erro = `(err, req, res, next)`, registrado por último.
- `next(err)` (ou rejeição em `async`, no Express 5) leva ao tratador central.
- Autenticação (401) ≠ autorização (403); valide tudo; padronize erros.
- CORS é política do navegador; rate limit protege o servidor; cabeçalhos de segurança protegem o usuário.

## Checklist de aprendizagem

- [ ] Prevejo a ordem dos logs do exemplo 01.
- [ ] Implementei autenticação Bearer e autorização por papel.
- [ ] Criei um middleware de validação reutilizável.
- [ ] Centralizei erros com `AppError` e request id.
- [ ] Testei CORS com preflight e o rate limit com `Retry-After`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Express — Using middleware](https://expressjs.com/en/guide/using-middleware.html)
- [Express — Writing middleware](https://expressjs.com/en/guide/writing-middleware.html)
- [Express — Error handling](https://expressjs.com/en/guide/error-handling.html)
- [Express — Production best practices: security](https://expressjs.com/en/advanced/best-practice-security.html)
- [MDN — Cross-Origin Resource Sharing (CORS)](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
- [OWASP — HTTP Security Response Headers Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)
- [IETF draft — RateLimit header fields for HTTP](https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/)
