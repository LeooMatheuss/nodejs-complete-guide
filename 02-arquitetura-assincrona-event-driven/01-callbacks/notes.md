# Anotações — Callbacks

## Modelo mental

- Callback assíncrono = "me chame quando terminar".
- Erro é **valor**, não exceção, porque a pilha original já não existe.

## Padrão que sempre uso

```js
function op(arg, cb) {
  doSomething(arg, (err, res) => {
    if (err) return cb(err);
    cb(null, transform(res));
  });
}
```

## Minhas observações

<!-- anotações pessoais -->
