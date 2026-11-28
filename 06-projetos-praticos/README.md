# Módulo 06 — Projetos práticos

> Quatro projetos progressivos que aplicam os módulos anteriores. A mesma ideia evolui: de um servidor HTTP nativo a uma API Express com persistência, passando por uma API REST sem framework.

[⬅ Módulo anterior](../05-expressjs/README.md) · [Início](../README.md)

| # | Projeto | Tecnologias | Testes |
|---|---|---|---|
| 01 | [Servidor HTTP com módulos nativos](01-servidor-http/README.md) | `http`, `fs`, `stream`, `path` | 8 |
| 02 | [API REST sem framework](02-api-rest/README.md) | `http`, roteador próprio, validação manual | 5 |
| 03 | [API REST com Express](03-api-com-express/README.md) | Express 5, camadas, auth, CORS, rate limit | 8 |
| 04 | [API com persistência de dados](04-api-com-persistencia/README.md) | Projeto 03 + repositório em arquivo JSON | 14 |

## Progressão

```text
01 servidor nativo ──▶ 02 API sem framework ──▶ 03 mesma API com Express ──▶ 04 + persistência
   (estáticos, logs,     (roteador, body,          (camadas, middlewares,       (escrita atômica,
    shutdown)             validação, erros)          segurança)                   fila, health)
```

## Executar todos os testes

Na raiz do repositório:

```bash
npm install
npm test
```

Ou em cada projeto: `cd 06-projetos-praticos/<projeto> && npm test`.

## Padrões comuns

- `createApp()`/`createHandler()` sem `listen` → testes em porta aleatória.
- `server.js` concentra efeitos colaterais: porta, timeouts e sinais.
- Configuração por variáveis de ambiente, validada na inicialização.
- Erros em formato único com `requestId`.
- Testes de integração com `node:test` + `fetch` (nenhuma dependência de teste).
