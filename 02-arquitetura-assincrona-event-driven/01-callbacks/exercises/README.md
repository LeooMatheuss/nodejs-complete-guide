# Exercícios — Callbacks

| Nível | Exercício | Tema |
|---|---|---|
| 1/2 — Fundamentos e aplicação | [exercise-01.js](exercise-01.js) | Função error-first que lê e valida JSON |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `series` e `retry` com callbacks |

Soluções: [solutions/](solutions/).

## Nível 4 — Desafio de aplicação real

Implemente sua própria `promisify(fn)` (sem usar `util.promisify`) e uma `callbackify(asyncFn)`. Teste-as com `fs.readFile` e com uma função `async` que lança erro. Compare o comportamento com `util.callbackify` quando a Promise rejeita com um valor falsy (ex.: `Promise.reject(null)`) — leia a documentação oficial para entender o porquê.
