# 03 — Primeiros passos: scripts, argumentos, variáveis de ambiente e módulos

> Executar scripts, ler argumentos de linha de comando, usar variáveis de ambiente com segurança, controlar códigos de saída e — principalmente — entender **CommonJS** e **ES Modules**.

[⬅ Aula anterior](../02-instalacao-configuracao/README.md) · [Módulo 01](../README.md) · [Próximo módulo ➡](../../02-arquitetura-assincrona-event-driven/README.md)

## Objetivos de aprendizagem

- Executar scripts e usar o REPL.
- Ler argumentos com `process.argv` e `util.parseArgs`.
- Usar variáveis de ambiente para configuração (12-Factor App).
- Encerrar processos corretamente com códigos de saída.
- Diferenciar **CommonJS** (`require`) e **ES Modules** (`import`) e fazer interoperabilidade entre eles.

## Pré-requisitos

- [Instalação e configuração](../02-instalacao-configuracao/README.md).

## Introdução conceitual

Um programa Node.js é um **processo** do sistema operacional. Ele recebe **argumentos**, herda **variáveis de ambiente**, escreve em **stdout/stderr** e termina com um **código de saída** (0 = sucesso, ≠ 0 = falha). Ferramentas como shells, CI e orquestradores (Docker, Kubernetes, systemd) dependem dessas convenções.

Para organizar código em arquivos, o Node suporta dois sistemas de módulos:

- **CommonJS (CJS)**: o sistema original do Node — `require()` e `module.exports`. Carregamento **síncrono**.
- **ES Modules (ESM)**: o padrão oficial da linguagem — `import`/`export`. Carregamento **assíncrono**, análise estática, `await` no nível superior.

## Como funciona

### Como o Node decide se um arquivo é CJS ou ESM

| Situação | Tratado como |
|---|---|
| Extensão `.mjs` | ESM |
| Extensão `.cjs` | CJS |
| `.js` com `"type": "module"` no `package.json` mais próximo | ESM |
| `.js` com `"type": "commonjs"` ou sem `"type"` | CJS (com detecção de sintaxe ESM nas versões recentes — veja abaixo) |

> **Diferença entre versões:** a partir do Node 22.7 (padrão; antes atrás de `--experimental-detect-module`), um `.js` sem `"type"` que contém sintaxe ESM é executado como ESM automaticamente. Ainda assim, **declare `"type"` explicitamente** — é mais rápido e previsível. Este repositório usa `"type": "module"`.

### Diferenças práticas

| Recurso | CommonJS | ES Modules |
|---|---|---|
| Importar | `const fs = require('node:fs')` | `import fs from 'node:fs'` |
| Exportar | `module.exports = {...}` / `exports.x = ...` | `export const x` / `export default` |
| Caminho do arquivo atual | `__filename`, `__dirname` | `import.meta.filename`, `import.meta.dirname` (v20.11+) ou `fileURLToPath(import.meta.url)` |
| `await` no nível superior | ✖ | ✔ |
| Extensão no import relativo | Opcional | **Obrigatória** (`./util.js`) |
| Importar JSON | `require('./x.json')` | `import data from './x.json' with { type: 'json' }` |
| Carregar o outro sistema | `require(esm)` (v22.12+/v20.19+, sem top-level await) | `import cjs from './x.cjs'` (sempre funciona) |

### Interoperabilidade

- **ESM → CJS:** sempre funciona. `module.exports` vira o `default`; o Node tenta detectar exports nomeados estaticamente.
- **CJS → ESM:** `await import('./x.mjs')` funciona sempre (assíncrono). `require()` de ESM síncrono é suportado sem flag a partir do **Node 22.12** e **20.19**, desde que o módulo não use `await` no nível superior.
- **`createRequire(import.meta.url)`** cria uma função `require` dentro de ESM — útil para módulos nativos `.node` ou APIs que só existem em CJS.

## Sintaxe e principais características

```js
// Argumentos com validação nativa (estável desde v20.0)
import { parseArgs } from 'node:util';
const { values, positionals } = parseArgs({
  options: { port: { type: 'string', short: 'p', default: '3000' }, verbose: { type: 'boolean' } },
  allowPositionals: true,
});

// Variável de ambiente com padrão explícito
const port = Number(process.env.PORT ?? 3000);

// Código de saída sem cortar a saída pendente
process.exitCode = 1; // prefira a process.exit(1)
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | CLI com `parseArgs`, ajuda (`--help`) e código de saída. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Configuração por variáveis de ambiente com validação e falha rápida. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | ESM importando CJS, `createRequire`, `import()` dinâmico e JSON. |
| [modules/](examples/modules/) | Apoio | Módulos `.cjs` e `.mjs` usados pelo exemplo 03. |

```bash
node examples/01-exemplo-basico.js --name Ana --times 2
node examples/01-exemplo-basico.js --help
PORT=8080 LOG_LEVEL=warn node examples/02-exemplo-intermediario.js
```

## Explicação linha por linha

Trecho de `01-exemplo-basico.js`:

```js
const { values } = parseArgs({                       // 1
  options: {
    name: { type: 'string', short: 'n', default: 'mundo' }, // 2
    times: { type: 'string', short: 't', default: '1' },    // 3
    help: { type: 'boolean', short: 'h' },
  },
  strict: true,                                       // 4
});
const times = Number(values.times);                   // 5
if (!Number.isInteger(times) || times < 1) {          // 6
  console.error('--times deve ser um inteiro ≥ 1');
  process.exitCode = 2;                               // 7
}
```

1. `parseArgs` lê `process.argv.slice(2)` por padrão.
2. `short: 'n'` permite `-n Ana`; `default` evita `undefined`.
3. `parseArgs` só conhece `string` e `boolean`: números chegam como texto e precisam de conversão.
4. `strict: true` lança erro para opções desconhecidas — evita erros de digitação silenciosos.
5. Conversão explícita.
6. Validação: nunca confie em entrada externa.
7. `exitCode = 2` (convenção para "uso incorreto") deixa o processo terminar naturalmente, sem perder logs ainda não escritos.

## Casos de uso reais

- CLIs internas (migrações, seeds, geração de relatórios).
- Configuração de serviços por ambiente (dev/staging/produção) seguindo o [12-Factor App](https://12factor.net/config).
- Bibliotecas que precisam funcionar para consumidores CJS e ESM.

## Boas práticas

- Valide toda configuração **na inicialização** e falhe rápido com mensagem clara.
- Centralize a leitura de `process.env` em um módulo `config` — o resto do código recebe valores tipados.
- Nunca imprima segredos em logs (mascare tokens).
- Em código novo, prefira **ESM**; use `.cjs` apenas para compatibilidade.
- Use o prefixo `node:` para módulos nativos.

## Erros comuns e como evitá-los

| Erro | Mensagem típica | Correção |
|---|---|---|
| Esquecer a extensão no import ESM | `ERR_MODULE_NOT_FOUND` | `import x from './x.js'` |
| Usar `__dirname` em ESM | `ReferenceError: __dirname is not defined` | `import.meta.dirname` |
| Misturar `require` e `import` no mesmo arquivo | `require is not defined in ES module scope` | `createRequire` ou converter para `import` |
| Tratar `process.env.X` como número/boolean | `"false"` é *truthy* | Converter explicitamente |
| `process.exit()` logo após `console.log` em pipe | Saída truncada | `process.exitCode` |

## Vantagens e limitações

- **ESM**: padrão da linguagem, análise estática (tree shaking), top-level await. Limitação: extensões obrigatórias e algumas ferramentas antigas ainda assumem CJS.
- **CJS**: compatibilidade com o ecossistema legado e carregamento síncrono. Limitação: não é o padrão do JavaScript; não funciona em navegadores.
- **Variáveis de ambiente**: universais e fáceis de injetar; porém são apenas strings e podem vazar via `/proc`, logs de erro ou processos filhos.

## Comparação com alternativas

| Necessidade | Nativo | Pacotes populares |
|---|---|---|
| Parse de argumentos | `util.parseArgs` | `commander`, `yargs` (subcomandos, ajuda automática) |
| Validação de config | Código próprio | `zod`, `envalid`, `joi` |
| Módulos | ESM | — (bundlers como esbuild convertem entre formatos) |

## Resumo

- Processo = argumentos + ambiente + stdio + código de saída.
- `util.parseArgs` resolve a maioria das CLIs sem dependências.
- `process.env` só tem strings: valide e converta na inicialização.
- ESM é o padrão moderno; CJS continua suportado; a interoperabilidade melhorou muito nas versões 22.x.

## Checklist de aprendizagem

- [ ] Criei uma CLI com `parseArgs` e `--help`.
- [ ] Sei por que preferir `process.exitCode` a `process.exit()`.
- [ ] Sei como o Node decide entre CJS e ESM.
- [ ] Sei importar CJS a partir de ESM e vice-versa.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Run Node.js scripts from the command line](https://nodejs.org/en/learn/command-line/run-nodejs-scripts-from-the-command-line)
- [How to read environment variables from Node.js](https://nodejs.org/en/learn/command-line/how-to-read-environment-variables-from-nodejs)
- [`util.parseArgs`](https://nodejs.org/api/util.html#utilparseargsconfig)
- [Modules: ECMAScript modules](https://nodejs.org/api/esm.html)
- [Modules: CommonJS modules](https://nodejs.org/api/modules.html)
- [Modules: Packages (`type`, `exports`)](https://nodejs.org/api/packages.html)
- [Process exit codes](https://nodejs.org/api/process.html#exit-codes)
