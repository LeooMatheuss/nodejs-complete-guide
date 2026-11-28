# Módulo 05 — Express.js

> O framework web mais usado do ecossistema Node, na versão **5**: servidores, rotas, métodos HTTP, parâmetros, query strings, `req`/`res`, middlewares (autenticação, validação, erros centralizados, CORS, rate limiting, segurança), templates e organização de APIs REST.

[⬅ Módulo anterior](../04-npm/README.md) · [Início](../README.md) · [Projetos práticos ➡](../06-projetos-praticos/README.md)

## Aulas

| # | Aula | Principais temas |
|---|---|---|
| 16 | [Introdução e servidor Express](16-servidor-express/README.md) | Express sobre `http`, `req`/`res`, configurações, `createApp` × `listen`, novidades do Express 5 |
| 17 | [Roteamento e APIs REST](17-roteamento/README.md) | Métodos, parâmetros, query strings, `Router`, `router.param`, `mergeParams`, paginação, versionamento |
| 18 | [Middlewares](18-middlewares/README.md) | Pipeline, autenticação, autorização, validação, erros centralizados, CORS, rate limiting, cabeçalhos de segurança |
| 19 | [Templates](19-templates/README.md) | `app.engine`, `res.render`, layouts/partials, estáticos, formulários, PRG, XSS |

## Mapa de conteúdos

| Tópico solicitado | Onde está |
|---|---|
| Introdução / criação de servidores / Request e Response | [Aula 16](16-servidor-express/README.md) |
| Rotas / métodos HTTP / parâmetros / query strings | [Aula 17](17-roteamento/README.md) |
| Estruturação de APIs REST / organização de aplicações | [Aula 17](17-roteamento/README.md) e [Projeto 03](../06-projetos-praticos/03-api-com-express/README.md) |
| Middlewares / autenticação / tratamento centralizado de erros | [Aula 18](18-middlewares/README.md) |
| Validação de dados | [Aula 18](18-middlewares/README.md) (`validate`) |
| Segurança / CORS / rate limiting | [Aula 18](18-middlewares/README.md#como-funciona) |
| Templates | [Aula 19](19-templates/README.md) |

## Dependências

O Express é a **única** dependência externa deste repositório (declarada no [package.json](../package.json) da raiz). Rode `npm install` na raiz antes dos exemplos. CORS, rate limiting, validação e cabeçalhos de segurança são implementados com recursos nativos para fins didáticos; cada aula indica as bibliotecas recomendadas para produção.

## Pré-requisitos

[Módulo 03 — http](../03-modulos-principais-nodejs/06-modulo-http/README.md) e [Módulo 04](../04-npm/README.md).
