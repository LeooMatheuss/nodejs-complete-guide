# Anotações — Async/Await

## Regras de ouro

1. Independente → `Promise.all`. Dependente → `await` em sequência.
2. Dentro de `try`, use `return await`.
3. Toda operação longa deve aceitar `signal`.

## Minhas observações

<!-- anotações pessoais -->
