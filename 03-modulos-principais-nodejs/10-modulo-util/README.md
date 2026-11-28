# 10 — Módulo `util`

> Ferramentas utilitárias do Node: converter callbacks em Promises (`promisify`), inspecionar objetos (`inspect`), formatar mensagens (`format`), checar tipos (`util.types`), comparar estruturas (`isDeepStrictEqual`), marcar APIs como depreciadas (`deprecate`), logs de depuração (`debuglog`) e texto colorido no terminal (`styleText`).

[⬅ Aula anterior](../09-modulo-events/README.md) · [Módulo 03](../README.md) · [Conteúdos complementares ➡](../complementares/fs-e-fs-promises/README.md)

## Objetivos de aprendizagem

- Converter APIs de callback com `promisify` e entender `util.promisify.custom`.
- Personalizar a representação de objetos em logs com `[util.inspect.custom]`.
- Usar `util.types` para checagens confiáveis (Promise, Date, RegExp, Proxy...).
- Comparar estruturas com `isDeepStrictEqual`.
- Depreciar APIs próprias com `util.deprecate` e habilitar logs com `NODE_DEBUG`.

## Pré-requisitos

- [Callbacks](../../02-arquitetura-assincrona-event-driven/01-callbacks/README.md) e [Promises](../../02-arquitetura-assincrona-event-driven/02-promises/README.md).

## Introdução conceitual

**Finalidade:** `node:util` reúne funções que o próprio Node usa internamente e expõe para os desenvolvedores. Várias funções antigas do módulo (`util.isArray`, `util.isString`, `util.log`, `util._extend`...) estão **depreciadas** — use os equivalentes da linguagem (`Array.isArray`, `typeof`, `Object.assign`).

## Como funciona

| Função | Uso |
|---|---|
| `promisify(fn)` | Função error-first → função que retorna Promise |
| `callbackify(asyncFn)` | O inverso (para integrar com APIs antigas) |
| `inspect(obj, { depth, colors, compact, sorted })` | Representação de depuração (é o que `console.log` usa) |
| `inspect.custom` | Símbolo para personalizar a saída de `inspect`/`console.log` |
| `format('%s tem %d anos %j', ...)` | Formatação estilo `printf` (`%s`, `%d`, `%i`, `%f`, `%j`, `%o`, `%O`, `%%`) |
| `types.isPromise`, `isDate`, `isRegExp`, `isProxy`, `isNativeError`... | Checagens que funcionam entre *realms* |
| `isDeepStrictEqual(a, b)` | Igualdade estrutural (mesma regra de `assert.deepStrictEqual`) |
| `deprecate(fn, msg, code)` | Emite `DeprecationWarning` uma vez |
| `debuglog('secao')` | Log ativado por `NODE_DEBUG=secao` |
| `styleText(format, text)` | Cores/estilos ANSI (estável no Node 22.13+; respeita `NO_COLOR` a partir de versões recentes — confira a documentação) |
| `parseArgs`, `parseEnv` | Vistos no [Módulo 01](../../01-fundamentos/03-primeiros-passos/README.md) |
| `getSystemErrorName(errno)` | `-2` → `'ENOENT'` |
| `aborted(signal, resource)` | Promise que resolve quando o signal aborta |

## Sintaxe e principais características

```js
import util from 'node:util';
import { execFile } from 'node:child_process';

const execFileAsync = util.promisify(execFile);         // usa promisify.custom → { stdout, stderr }
const { stdout } = await execFileAsync('node', ['-v']);

class Money {
  constructor(cents) { this.cents = cents; }
  [util.inspect.custom]() { return `Money(R$ ${(this.cents / 100).toFixed(2)})`; }
}
console.log(new Money(1990)); // Money(R$ 19.90)
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | `format`, `inspect` (profundidade, ordenação, objetos circulares), `types` e `isDeepStrictEqual`. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | `promisify`/`callbackify`, `promisify.custom` e o caso especial de `setTimeout`/`execFile`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Classe de domínio com `inspect.custom` que **oculta segredos** em logs, `deprecate` e `debuglog`. |

```bash
NODE_DEBUG=billing node examples/03-exemplo-avancado.js
```

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
[inspect.custom](depth, options, inspect) {          // 1
  if (depth < 0) return options.stylize('[Credential]', 'special'); // 2
  const masked = `${this.#token.slice(0, 4)}…`;      // 3
  return `Credential ${inspect({ user: this.user, token: masked }, options)}`; // 4
}
```

1. O Node chama este método quando o objeto é logado ou inspecionado. Recebe a profundidade restante, as opções e a própria função `inspect`.
2. Se a profundidade acabou (objeto aninhado demais), devolve um resumo estilizado.
3. **Mascara** o token: logs vão para sistemas externos (ELK, Datadog) e nunca devem conter segredos.
4. Reutiliza `inspect` com as mesmas opções (cores, compactação) para formatar o resto.

> Campos privados (`#token`) já não aparecem no `console.log`, mas `JSON.stringify` ou spreads acidentais podem expor propriedades públicas. Defina também `toJSON()` quando necessário.

## Casos de uso reais

- Migrar bibliotecas antigas de callback para async/await com `promisify`.
- Logs legíveis e seguros (`inspect.custom`, `toJSON`).
- Depreciar funções da sua biblioteca com aviso padronizado (`DEP_MINHA_LIB_001`).
- Diagnóstico em produção ligado/desligado por variável (`NODE_DEBUG`).

## Boas práticas

- Prefira os módulos `/promises` nativos (`fs/promises`, `timers/promises`, `stream/promises`) a `promisify` quando existirem.
- Não use funções depreciadas de `util` (`isArray`, `isFunction`, `log`, `_extend`).
- Use `types.isNativeError` ou `Error.isError` (quando disponível) em vez de `instanceof Error` quando objetos vêm de outros *realms* (ex.: `vm`).
- Nunca registre objetos com segredos sem máscara.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| `promisify` de método sem `bind` | `this` indefinido dentro do método | `promisify(obj.method.bind(obj))` |
| `promisify` em função que não é error-first | Promise nunca resolve ou resolve errado | Use `new Promise` manual |
| Logar objetos gigantes | Logs ilegíveis/lentos | `inspect(obj, { depth: 2, maxArrayLength: 10 })` |
| Comparar objetos com `===` | Compara referência | `isDeepStrictEqual` |

## Vantagens e limitações

**Vantagens:** soluções nativas, testadas e usadas pelo próprio Node; sem dependências.

**Limitações:** o módulo mistura APIs modernas e legadas (atenção às depreciadas); `inspect` é para **depuração**, não para serialização (use `JSON.stringify`).

## Comparação com alternativas

| Necessidade | `util` | Alternativa |
|---|---|---|
| Promisificar | `promisify` | Módulos `/promises` nativos |
| Cores no terminal | `styleText` | `chalk`, `picocolors` |
| Logs de depuração | `debuglog` | `debug` (npm), loggers estruturados (`pino`) |
| Igualdade profunda | `isDeepStrictEqual` | `lodash.isEqual` |

## Resumo

- `promisify`/`callbackify` fazem a ponte entre estilos assíncronos.
- `inspect` controla como objetos aparecem em logs; `inspect.custom` personaliza.
- `types`, `isDeepStrictEqual`, `deprecate`, `debuglog` e `styleText` evitam dependências.

## Checklist de aprendizagem

- [ ] Usei `promisify` e entendo o papel de `promisify.custom`.
- [ ] Personalizei um objeto com `inspect.custom` mascarando dados sensíveis.
- [ ] Usei `NODE_DEBUG` com `debuglog`.
- [ ] Sei quais funções de `util` estão depreciadas.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Util — documentação da API](https://nodejs.org/api/util.html)
- [`util.promisify`](https://nodejs.org/api/util.html#utilpromisifyoriginal)
- [`util.inspect`](https://nodejs.org/api/util.html#utilinspectobject-options)
- [Deprecated APIs](https://nodejs.org/api/deprecations.html)
