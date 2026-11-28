# Exercícios — crypto

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | Tokens de redefinição de senha (gerar, guardar só o hash, verificar) |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Cookie assinado `valor.assinatura` com HMAC e expiração |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Para cada cenário, escolha hash, HMAC, KDF de senha ou cifra: (a) guardar a senha do usuário; (b) conferir se um download não foi corrompido; (c) guardar o token OAuth de terceiros para reutilizar depois; (d) garantir que um cookie não foi alterado pelo cliente.

## Nível 4 — Desafio de aplicação real

Implemente *envelope encryption*: uma chave mestra (KEK) cifra chaves de dados (DEK) aleatórias; cada registro é cifrado com sua DEK. Mostre como rotacionar a KEK re-cifrando apenas as DEKs, sem tocar nos dados.
