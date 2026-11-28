# Exercícios — URL e timers

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `buildApiUrl(base, path, query)` e `parsePagination(url)` |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Cache com expiração (TTL) usando timers com `unref` |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Desenhe a anatomia (como no README) de `http://localhost:3000/api/users/7?fields=name,email#perfil` e diga o valor de `origin`, `host` e `pathname`.

## Nível 4 — Desafio de aplicação real

Complete `validateWebhookUrl` do [exemplo 03](../examples/03-exemplo-avancado.js) resolvendo o DNS (`dns.promises.lookup` com `all: true`) e rejeitando se **qualquer** IP for privado. Depois, pesquise *DNS rebinding* e explique por que é preciso fixar o IP validado na conexão (ex.: opção `lookup` do `http.request`).
