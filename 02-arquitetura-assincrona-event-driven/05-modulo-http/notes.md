# Anotações — HTTP orientado a eventos

- `createServer(fn)` ≡ `server.on('request', fn)`.
- `res.on('close')` + `!res.writableFinished` ⇒ cliente desistiu.
- Sempre limitar o corpo.

## Minhas observações

<!-- anotações pessoais -->
