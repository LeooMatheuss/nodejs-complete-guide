# Projeto 01 — Servidor HTTP com módulos nativos

> Um servidor web completo usando **somente** `node:http`, `node:fs`, `node:stream` e `node:path`: arquivos estáticos com streaming e cache (ETag/304), endpoints JSON, logs com request id, cabeçalhos de segurança, timeouts e desligamento gracioso.

[⬅ Projetos práticos](../README.md) · [Próximo projeto ➡](../02-api-rest/README.md)

## Objetivos

Aplicar os conhecimentos dos módulos [02](../../02-arquitetura-assincrona-event-driven/README.md) e [03](../../03-modulos-principais-nodejs/README.md) em uma aplicação pequena, porém com preocupações reais de produção.

## Requisitos

| # | Requisito | Onde |
|---|---|---|
| R1 | Servir arquivos de `public/` com o `content-type` correto | `src/static.js` |
| R2 | Não carregar arquivos inteiros na memória (streaming) | `pipeline(createReadStream, res)` |
| R3 | Cache condicional: `ETag` + `304 Not Modified` | `src/static.js` |
| R4 | Bloquear *path traversal* (inclusive `%2f` e byte nulo) | `resolveSafePath` |
| R5 | `GET /health` e `GET /api/time` em JSON | `src/app.js` |
| R6 | 404 e 405 (com `Allow`) corretos | `src/app.js` |
| R7 | Request id, log por requisição e cabeçalhos de segurança | `src/app.js` |
| R8 | Configuração por variáveis de ambiente validada | `src/config.js` |
| R9 | Timeouts do servidor e desligamento gracioso (`SIGTERM`/`SIGINT`) | `src/server.js` |

## Arquitetura

```text
01-servidor-http/
├── package.json
├── public/              arquivos estáticos (index.html, styles.css, app.js)
├── src/
│   ├── config.js        lê e valida PORT, HOST, PUBLIC_DIR, LOG_REQUESTS
│   ├── static.js        resolveSafePath + serveStatic (stream, MIME, ETag)
│   ├── app.js           createHandler: roteamento, headers, logs, erros
│   └── server.js        listen, timeouts, sinais (único arquivo com efeitos colaterais)
└── test/app.test.js     testes de integração (node:test + fetch)
```

```text
requisição → handler (request id, headers de segurança, log no 'finish')
             ├─ /health, /api/time → JSON
             ├─ GET/HEAD → serveStatic → 200 | 304 | 403 | (não existe → 404)
             └─ outros métodos → 405 + Allow
```

## Instalação e execução

Não há dependências externas.

```bash
cd 06-projetos-praticos/01-servidor-http
npm start                 # http://127.0.0.1:3000
PORT=8080 npm start       # outra porta
npm run dev               # reinicia ao salvar (node --watch)
```

## Testes

```bash
npm test
```

Os testes sobem o handler em uma porta aleatória e cobrem: health, JSON, arquivos estáticos, ETag/304, HEAD, 404/405, path traversal e validação de configuração.

## Decisões técnicas

| Decisão | Motivo | Quando seria inadequada |
|---|---|---|
| `createHandler` separado de `server.js` | Testes sem porta fixa e sem efeitos colaterais | — |
| ETag fraca (tamanho + mtime) | Barata, sem ler o arquivo | Quando o conteúdo muda sem alterar mtime/tamanho (raro); use hash do conteúdo |
| `cache-control: max-age=300` | Equilíbrio entre cache e atualizações | Arquivos com hash no nome merecem `max-age` longo + `immutable` |
| Host padrão `127.0.0.1` | Não expor o servidor na rede por acidente | Em contêiner, use `HOST=0.0.0.0` |
| Sem framework | Objetivo didático e zero dependências | Aplicações maiores: Express/Fastify |

## Limitações conhecidas

- Sem compressão (gzip/brotli) nem suporte a `Range` (download parcial).
- Sem HTTPS (em produção, normalmente terminado por um proxy reverso).
- MIME types limitados aos listados em `static.js`.

## Conceitos aplicados

[Módulo http](../../03-modulos-principais-nodejs/06-modulo-http/README.md) · [path](../../03-modulos-principais-nodejs/08-modulo-path/README.md) · [fs](../../03-modulos-principais-nodejs/complementares/fs-e-fs-promises/README.md) · [streams](../../03-modulos-principais-nodejs/complementares/buffer-e-stream/README.md) · [process e sinais](../../03-modulos-principais-nodejs/complementares/os-e-process/README.md)
