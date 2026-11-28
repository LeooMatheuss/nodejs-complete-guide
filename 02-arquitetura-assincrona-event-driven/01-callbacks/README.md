# 01 — Callbacks

> A forma original de programação assíncrona no Node.js: funções passadas como argumento para serem chamadas quando uma operação termina. Inclui a convenção **error-first**, o **callback hell** e como escapar dele.

[⬅ Módulo 02](../README.md) · [Próxima aula ➡](../02-promises/README.md)

## Objetivos de aprendizagem

- Diferenciar callbacks **síncronos** (ex.: `Array.prototype.map`) de **assíncronos** (ex.: `fs.readFile`).
- Aplicar a convenção **error-first** (`(err, result) => {}`).
- Reconhecer e refatorar **callback hell**.
- Evitar armadilhas clássicas: chamar o callback duas vezes, "Zalgo" (às vezes síncrono, às vezes assíncrono) e exceções perdidas.
- Converter APIs de callback em Promises com `util.promisify`.

## Pré-requisitos

- Funções como valores (funções de primeira classe) e closures.
- [Introdução ao Node.js](../../01-fundamentos/01-introducao-nodejs/README.md) (noção de Event Loop).

## Introdução conceitual

Em JavaScript, funções são valores: podem ser passadas como argumento. Um **callback** é uma função entregue a outra para ser chamada depois. No Node, as APIs de I/O clássicas recebem um callback como **último argumento** e o chamam quando a operação termina — enquanto isso, a thread principal continua livre.

```js
fs.readFile('config.json', 'utf8', (err, data) => {
  if (err) return console.error('falhou:', err.message);
  console.log('conteúdo:', data);
});
console.log('isso aparece ANTES do conteúdo');
```

## Como funciona

1. `fs.readFile` registra a operação na libuv e **retorna imediatamente**.
2. O script continua; a pilha de chamadas esvazia.
3. Quando o SO conclui a leitura, a libuv enfileira o callback.
4. O Event Loop retira o callback da fila e o executa com `(null, data)` ou `(err)`.

### Convenção error-first

| Posição | Conteúdo |
|---|---|
| 1º argumento | `Error` ou `null`/`undefined` |
| 2º em diante | Resultado(s), apenas quando não houve erro |

O motivo: **exceções não atravessam fronteiras assíncronas.** Um `try/catch` em volta de `fs.readFile(...)` não captura um erro que acontece depois, em outra volta do Event Loop. Por isso o erro é **entregue** como argumento.

```js
try {
  fs.readFile('nao-existe.txt', (err) => { /* o erro chega AQUI */ });
} catch (e) {
  // nunca executa para erros de I/O
}
```

## Sintaxe e principais características

```js
function operation(input, callback) {
  // ... trabalho assíncrono ...
  callback(null, result); // sucesso
  // ou
  callback(new Error('motivo')); // falha
}
```

Regras de um bom callback-API:

1. Chame o callback **exatamente uma vez**.
2. Seja **sempre** assíncrono (ou sempre síncrono) — nunca os dois. Use `process.nextTick` para adiar resultados disponíveis imediatamente.
3. Use `return callback(err)` para não continuar após um erro.
4. Não lance exceções para o chamador: entregue-as ao callback.

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Callback síncrono × assíncrono; leitura de arquivo error-first. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Callback hell em um fluxo real (ler → validar → processar → gravar) e a refatoração com funções nomeadas. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Execução paralela com limite de concorrência usando só callbacks; `util.promisify`. |

## Explicação linha por linha

Trecho de `02-exemplo-intermediario.js` (versão refatorada):

```js
function loadOrders(file, done) {
  readFile(file, 'utf8', (err, text) => {        // 1
    if (err) return done(err);                    // 2
    let orders;
    try {
      orders = JSON.parse(text);                  // 3
    } catch (parseError) {
      return done(parseError);                    // 4
    }
    done(null, orders);                           // 5
  });
}
```

1. Inicia a leitura assíncrona; o callback interno recebe o resultado.
2. **`return`** é essencial: sem ele, o código continuaria e `done` poderia ser chamado duas vezes.
3. `JSON.parse` é síncrono e **pode lançar**.
4. Convertemos a exceção síncrona em erro error-first — o chamador trata tudo em um só lugar.
5. Sucesso: `null` no primeiro argumento.

> Note que `done(null, orders)` está **fora** do `try`. Se estivesse dentro, uma exceção lançada pelo *próprio callback do chamador* seria capturada e `done` seria chamado uma segunda vez com o erro.

## Casos de uso reais

- APIs nativas legadas (`fs`, `dns`, `zlib`, `crypto.randomBytes`) e muitas bibliotecas antigas.
- Callbacks de **eventos** (`server.on('request', handler)`) — ainda o padrão em EventEmitter.
- Funções de ordem superior síncronas (`map`, `filter`, `sort`).

## Boas práticas

- Prefira **Promises/async-await** em código novo; use callbacks quando a API exigir.
- Converta APIs de callback com `util.promisify` ou use a versão `/promises` do módulo (`node:fs/promises`).
- Dê nomes às funções de callback: melhora stack traces e legibilidade.
- Mantenha a assinatura error-first em APIs públicas baseadas em callback.

## Erros comuns e como evitá-los

| Erro | Sintoma | Correção |
|---|---|---|
| Esquecer o `return` após `callback(err)` | Callback chamado duas vezes; "Cannot set headers after they are sent" | `return callback(err)` |
| Ignorar o `err` | Falhas silenciosas, `data` undefined | Sempre tratar o primeiro argumento |
| `try/catch` em volta da chamada assíncrona | Erro não capturado | Tratar o erro dentro do callback |
| API às vezes síncrona ("Zalgo") | Ordem de execução imprevisível | `process.nextTick(callback, ...)` para resultados imediatos |
| Lançar dentro do callback | Exceção não capturada derruba o processo | Entregar o erro adiante ou tratá-lo localmente |

## Vantagens e limitações

**Vantagens:** simples, sem alocação extra de objetos, onipresentes nas APIs do Node e em eventos.

**Limitações:** composição difícil (sequência, paralelismo, timeout), aninhamento profundo, tratamento de erro repetitivo, nenhuma garantia de "chamado uma vez".

## Comparação com alternativas

| Abordagem | Composição | Tratamento de erro | Legibilidade |
|---|---|---|---|
| Callbacks | Manual | Manual em cada nível | Baixa em fluxos longos |
| [Promises](../02-promises/README.md) | `then`, `Promise.all` | `.catch` único | Boa |
| [async/await](../03-async-await/README.md) | Código sequencial | `try/catch` | Excelente |
| [EventEmitter](../04-event-emitter/README.md) | Vários eventos ao longo do tempo | Evento `error` | Boa para fluxos contínuos |

## Resumo

- Callback = função chamada depois. No Node: **último argumento** e **error-first**.
- Exceções não atravessam o Event Loop → erros são passados como argumento.
- Callback hell se resolve com funções nomeadas, módulos pequenos e, sobretudo, Promises.
- `util.promisify` faz a ponte para o mundo das Promises.

## Checklist de aprendizagem

- [ ] Sei explicar por que `try/catch` não captura erros de `fs.readFile`.
- [ ] Escrevo funções error-first que chamam o callback exatamente uma vez.
- [ ] Sei o que é "Zalgo" e como evitá-lo.
- [ ] Sei converter uma API de callback com `util.promisify`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [JavaScript Asynchronous Programming and Callbacks — nodejs.org/learn](https://nodejs.org/en/learn/asynchronous-work/javascript-asynchronous-programming-and-callbacks)
- [Error handling: error-first callbacks](https://nodejs.org/api/errors.html#error-first-callbacks)
- [`util.promisify`](https://nodejs.org/api/util.html#utilpromisifyoriginal)
- [Understanding `process.nextTick()`](https://nodejs.org/en/learn/asynchronous-work/understanding-processnexttick)
