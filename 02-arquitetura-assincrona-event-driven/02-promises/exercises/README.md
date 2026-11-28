# Exercícios — Promises

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `withTimeout` e `delay` sem vazamento de timers |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Implementar `promiseAll` e `promiseAllSettled` do zero |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Sem executar, escreva a saída de:

```js
Promise.resolve(1)
  .then((x) => x + 1)
  .then((x) => { throw new Error(String(x)); })
  .catch((e) => Number(e.message) * 10)
  .then(console.log);
```

Depois execute com `node -e` e compare.

## Nível 4 — Desafio de aplicação real

Implemente `promiseAny` do zero, incluindo o `AggregateError` com os erros **na ordem original** das Promises, e `promiseRace`. Escreva testes com `node:test` para casos de borda: lista vazia, valores que não são Promises e Promises já resolvidas.
