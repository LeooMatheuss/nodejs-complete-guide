# Anotações — EventEmitter

- `emit` = laço síncrono sobre os listeners.
- `error` sem listener = `throw`.
- Limite padrão de 10 listeners por evento é só um **aviso** de possível vazamento.

## Minhas observações

<!-- anotações pessoais -->
