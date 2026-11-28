# 06 — Módulo `http`

> Referência prática do módulo `node:http`: criar servidores, ler requisições, enviar respostas com status e cabeçalhos corretos, consumir APIs como cliente (`http.request` e `fetch`), configurar timeouts e aplicar cuidados de segurança.

[⬅ Módulo 03](../README.md) · [Próxima aula ➡](../07-modulo-https/README.md)

## Objetivos de aprendizagem

- Criar um servidor com `http.createServer` e responder com `writeHead`/`setHeader`/`end`.
- Interpretar método, URL (`new URL`), query string e cabeçalhos.
- Usar os **códigos de status** e cabeçalhos adequados (`content-type`, `content-length`, `location`, `cache-control`).
- Fazer requisições como cliente com `http.request` e com `fetch` (nativo, baseado no undici).
- Configurar timeouts do servidor e do cliente.

## Pré-requisitos

- [HTTP como sistema orientado a eventos](../../02-arquitetura-assincrona-event-driven/05-modulo-http/README.md).

## Introdução conceitual

**Finalidade:** implementar HTTP/1.1 (cliente e servidor) sobre TCP. É a base de Express, Fastify, Koa e praticamente todo servidor web em Node. Para HTTP/2 existe o módulo `node:http2`; para TLS, [`node:https`](../07-modulo-https/README.md).

Uma mensagem HTTP tem: **linha inicial** (método + caminho, ou status), **cabeçalhos** (`nome: valor`, sem distinção de maiúsculas) e **corpo** opcional.

```http
POST /api/orders?notify=true HTTP/1.1
Host: localhost:3000
Content-Type: application/json
Content-Length: 27

{"sku":"A1","quantity":2}
```

## Como funciona

### Principais classes e métodos

| API | Papel |
|---|---|
| `http.createServer([options], handler)` | Cria um `http.Server` |
| `server.listen(port, [host], cb)` | Começa a aceitar conexões |
| `server.close(cb)` / `closeIdleConnections()` / `closeAllConnections()` | Encerramento |
| `req.method`, `req.url`, `req.headers` | Dados da requisição (`headers` com nomes em minúsculas) |
| `res.statusCode`, `res.setHeader(n, v)`, `res.writeHead(status, headers)` | Status e cabeçalhos |
| `res.write(chunk)`, `res.end([data])` | Corpo e finalização |
| `http.request(url, options, cb)` / `http.get` | Cliente de baixo nível |
| `http.Agent({ keepAlive: true })` | Reutilização de conexões no cliente |
| `http.STATUS_CODES`, `http.METHODS` | Tabelas de referência |

### Códigos de status mais usados

| Código | Significado | Quando usar |
|---|---|---|
| 200 OK | Sucesso com corpo | GET, PUT/PATCH com retorno |
| 201 Created | Recurso criado | POST (com cabeçalho `Location`) |
| 204 No Content | Sucesso sem corpo | DELETE |
| 301/308 | Redirecionamento permanente | URL mudou definitivamente |
| 304 Not Modified | Cache válido | `ETag`/`If-None-Match` |
| 400 Bad Request | Entrada malformada | JSON inválido |
| 401 / 403 | Não autenticado / sem permissão | Autenticação/autorização |
| 404 Not Found | Recurso inexistente | |
| 405 Method Not Allowed | Método não suportado na rota | Com cabeçalho `Allow` |
| 413 / 415 | Corpo grande demais / tipo não suportado | Validação de entrada |
| 422 Unprocessable Content | Dados válidos sintaticamente, mas inválidos | Validação de regras |
| 429 Too Many Requests | Limite de taxa | Com `Retry-After` |
| 500 / 503 | Erro interno / indisponível | |

### Timeouts do servidor (valores padrão no Node 22)

| Propriedade | Padrão | Protege contra |
|---|---|---|
| `server.requestTimeout` | 300 000 ms | Requisições que nunca terminam de chegar |
| `server.headersTimeout` | 60 000 ms | Envio lento de cabeçalhos (*Slowloris*) |
| `server.keepAliveTimeout` | 5 000 ms | Conexões ociosas mantidas abertas |
| `server.maxHeadersCount` / `maxHeaderSize` (opção) | 2000 / 16 KiB | Cabeçalhos abusivos |

> Valores padrão mudam entre versões; confira a documentação da sua versão.

## Sintaxe e principais características

```js
import http from 'node:http';

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);
  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok' }));
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'not found' }));
});
server.listen(3000);
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Servidor com rotas, query string, status e cabeçalhos corretos. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Cliente: `http.request` (baixo nível) × `fetch`; `Agent` com keep-alive; timeouts. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Arquivos estáticos com stream, proteção contra *path traversal*, `ETag`/304 e cabeçalhos de segurança. |

Todos os exemplos sobem em porta aleatória, fazem requisições a si mesmos e encerram. Use `--serve` para manter no ar (porta 3000).

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js` (proteção contra *path traversal*):

```js
const requested = decodeURIComponent(url.pathname);        // 1
const filePath = path.join(PUBLIC_DIR, requested);         // 2
if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {         // 3
  return send(res, 403, 'acesso negado');
}
```

1. Decodifica a URL. `new URL` já normaliza `..` e `%2e%2e`, mas **não** decodifica `%2f` (barra codificada): `/..%2f..%2fpackage.json` chega aqui como um único segmento e só vira `../../package.json` depois do `decodeURIComponent`. Por isso a validação deve ser feita **depois** de decodificar.
2. `path.join` **normaliza** o caminho: `public/../../etc/passwd` vira `/etc/passwd`.
3. Garante que o caminho final continua **dentro** do diretório público. O `+ path.sep` evita que `/srv/public-secrets` passe por começar com `/srv/public`.

## Casos de uso reais

- Health checks e endpoints de métricas leves sem framework.
- Proxies, webhooks e serviços muito pequenos.
- Clientes HTTP para integrar com APIs (preferencialmente com `fetch`).
- Entender o que frameworks como Express fazem por baixo.

## Boas práticas

- Sempre defina `content-type` (com `charset=utf-8` para texto).
- Calcule `content-length` com `Buffer.byteLength` (bytes, não caracteres).
- Nunca exponha stack traces ou mensagens internas em respostas 500.
- Configure timeouts e limites de corpo; atrás de proxy, alinhe `keepAliveTimeout` com o balanceador.
- Adicione cabeçalhos de segurança (`x-content-type-options: nosniff`, `content-security-policy`, etc.).
- Em clientes, defina timeout (`AbortSignal.timeout`) **sempre** — o padrão pode ser longo demais.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| `content-length` com `string.length` | Corpo truncado com acentos/emoji | `Buffer.byteLength(body)` |
| Comparar `req.url === '/users'` | Falha com query string (`/users?page=2`) | `new URL(req.url, base).pathname` |
| Usar `url.parse` (legado) | API depreciada, problemas de segurança | `new URL()` (WHATWG) |
| Esquecer de consumir a resposta no cliente | Conexão/socket não é liberado | `await res.text()` ou `res.resume()` |
| `writeHead` depois de `write` | `ERR_HTTP_HEADERS_SENT` | Definir cabeçalhos antes do corpo |

## Vantagens e limitações

**Vantagens:** zero dependências, desempenho, controle total, streams nativos.

**Limitações:** sem roteamento, parse de corpo, validação, cookies ou middlewares — tudo manual; fácil cometer erros de segurança.

## Comparação com alternativas

| Opção | Quando |
|---|---|
| `node:http` | Serviços mínimos, aprendizado, bibliotecas |
| [Express](../../05-expressjs/README.md) | APIs e sites com ecossistema maduro de middlewares |
| Fastify | Alto desempenho, validação por JSON Schema |
| `fetch` (cliente) | Padrão moderno para consumir APIs |
| `http.request` (cliente) | Controle fino de sockets, streaming de upload, agentes |

## Resumo

- `createServer` + `req`/`res`; use `new URL` para interpretar a URL.
- Status e cabeçalhos corretos são parte do contrato da API.
- Timeouts e limites protegem o servidor; `fetch` simplifica o lado cliente.

## Checklist de aprendizagem

- [ ] Criei um servidor com rotas, 404 e 405 com `Allow`.
- [ ] Sei quando usar 201, 204, 400, 404, 409, 422 e 500.
- [ ] Fiz a mesma requisição com `http.request` e com `fetch`.
- [ ] Servi arquivos estáticos com proteção contra *path traversal*.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [HTTP — documentação da API](https://nodejs.org/api/http.html)
- [Globals — `fetch`](https://nodejs.org/api/globals.html#fetch)
- [MDN — HTTP response status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)
- [MDN — HTTP headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers)
- [OWASP — Path Traversal](https://owasp.org/www-community/attacks/Path_Traversal)
