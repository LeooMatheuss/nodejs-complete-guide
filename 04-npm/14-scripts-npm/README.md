# 14 — Scripts npm

> Automatizar tarefas com o campo `scripts`: `npm run`, atalhos (`start`, `test`), hooks `pre`/`post`, scripts de ciclo de vida, variáveis `npm_*`, passagem de argumentos com `--`, `node --run` e cuidados de portabilidade e segurança.

[⬅ Aula anterior](../13-gerenciando-dependencias/README.md) · [Módulo 04](../README.md) · [Próxima aula ➡](../15-publicando-pacotes/README.md)

## Objetivos de aprendizagem

- Criar e executar scripts com `npm run <nome>` e os atalhos `npm start`/`npm test`.
- Usar hooks `pre<nome>` e `post<nome>` e conhecer os scripts de ciclo de vida (`prepare`, `prepublishOnly`, `postinstall`...).
- Passar argumentos para scripts (`npm run test -- --watch`).
- Ler variáveis que o npm injeta (`npm_lifecycle_event`, `npm_package_version`...).
- Escrever scripts portáveis entre Linux, macOS e Windows.

## Pré-requisitos

- [Inicializando projetos](../11-inicializando-projeto/README.md).

## Introdução conceitual

Scripts npm são **comandos de shell nomeados** no `package.json`. Eles documentam como o projeto é usado (`dev`, `build`, `test`, `lint`) e padronizam a execução na equipe e no CI.

Ao rodar `npm run build`, o npm:

1. adiciona `node_modules/.bin` ao início do `PATH` (por isso `eslint` funciona sem caminho completo);
2. executa `prebuild` (se existir), depois `build`, depois `postbuild`;
3. injeta variáveis de ambiente `npm_*`;
4. usa o shell do sistema (`sh` no Unix, `cmd.exe` no Windows, configurável com `script-shell`).

## Como funciona

### Scripts especiais

| Script | Quando roda |
|---|---|
| `start`, `test`, `stop`, `restart` | Atalhos: `npm start`, `npm test` (sem `run`) |
| `pre<x>` / `post<x>` | Antes/depois de `<x>` quando executado via `npm run` |
| `prepare` | Após `npm install` local e antes de `npm pack`/`publish` (ex.: build, git hooks) |
| `prepublishOnly` | Somente antes de `npm publish` (ex.: testes) |
| `preinstall` / `install` / `postinstall` | Durante a instalação **do pacote** — também em quem instala seu pacote |

> `postinstall` de dependências é um vetor comum de ataques de cadeia de suprimentos. Para pacotes que você publica, evite scripts de instalação; como consumidor, avalie `--ignore-scripts`.

### Variáveis injetadas

| Variável | Valor |
|---|---|
| `npm_lifecycle_event` | Nome do script em execução (`build`, `prebuild`...) |
| `npm_package_name` / `npm_package_version` | Campos do `package.json` |
| `npm_config_*` | Configurações do npm (`npm_config_registry`...) |
| `npm_command` | Comando do npm (`run-script`, `test`...) |
| `INIT_CWD` | Diretório onde o `npm` foi chamado |

### Argumentos

```bash
npm run test -- --test-name-pattern="users"   # tudo após "--" vai para o script
node --run test -- --watch                    # executor nativo (Node 22+): mais rápido, sem pre/post
```

### `npm run` × `node --run`

| | `npm run` | `node --run` (v22+) |
|---|---|---|
| Hooks `pre`/`post` | Sim | Não |
| Variáveis `npm_*` | Todas | Apenas algumas (`npm_lifecycle_event`, `npm_package_json`...) |
| `node_modules/.bin` no PATH | Sim | Sim |
| Velocidade de início | Mais lenta | Mais rápida |

## Sintaxe e principais características

```json
{
  "scripts": {
    "dev": "node --watch --env-file=.env src/server.js",
    "start": "node src/server.js",
    "lint": "eslint .",
    "pretest": "npm run lint",
    "test": "node --test",
    "build": "node scripts/build.js",
    "prepublishOnly": "npm test"
  }
}
```

**Portabilidade:** evite `rm -rf`, `cp`, `export VAR=x`, `&&` complexos e aspas simples (não funcionam no `cmd.exe`). Prefira scripts em Node (`node scripts/clean.js`) ou flags nativas (`--env-file`).

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | O que um script enxerga: `npm_*`, `PATH` com `.bin`, argumentos após `--`. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Mini executor de scripts com hooks `pre`/`post` e propagação de código de saída. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Executor **paralelo** com prefixo colorido por tarefa (como `concurrently`) e encerramento em falha. |
| [demo-project/](examples/demo-project/) | Apoio | `package.json` de demonstração usado pelos exemplos 02 e 03. |

Experimente com o projeto de demonstração:

```bash
cd examples/demo-project
npm run build          # roda prebuild → build → postbuild
npm run info -- --verbose
```

## Explicação linha por linha

Trecho de `02-exemplo-intermediario.js`:

```js
async function runScript(pkg, name, args = []) {
  for (const step of [`pre${name}`, name, `post${name}`]) {      // 1
    if (!pkg.scripts[step]) continue;
    const command = step === name ? [pkg.scripts[step], ...args].join(' ') : pkg.scripts[step]; // 2
    const code = await exec(command, { npm_lifecycle_event: step }); // 3
    if (code !== 0) return code;                                  // 4
  }
  return 0;
}
```

1. A ordem é fixa: `pre`, o próprio script e `post`.
2. Argumentos extras (os que vêm depois de `--`) são anexados **apenas** ao script principal.
3. Cada etapa recebe `npm_lifecycle_event` com seu próprio nome — um script pode saber se está rodando como `prebuild` ou `build`.
4. Se uma etapa falha, as seguintes não rodam e o código de saída é propagado (o CI percebe a falha).

## Casos de uso reais

- Padronizar `dev`, `test`, `lint`, `build`, `start` em todos os projetos da equipe.
- `prepare` para compilar pacotes TypeScript ao instalar a partir do Git.
- `prepublishOnly` para impedir publicar com testes quebrados.
- Scripts de banco: `db:migrate`, `db:seed` (convenção `namespace:tarefa`).

## Boas práticas

- Nomes curtos e convencionais; agrupe com `:` (`test:unit`, `test:e2e`).
- Scripts complexos → arquivo `.js` em `scripts/` (portável e testável).
- Declare ferramentas como `devDependencies` (o `.bin` local garante a versão certa).
- Não coloque segredos nos scripts; use variáveis de ambiente.
- Evite `postinstall` em pacotes publicados.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| `npm run test --watch` (sem `--`) | `--watch` vira configuração do npm, não do script | `npm run test -- --watch` |
| `rm -rf dist && ...` | Quebra no Windows | `node -e "fs.rmSync('dist',{recursive:true,force:true})"` ou script Node |
| `VAR=1 node app.js` no script | Quebra no Windows | `--env-file`, script Node ou `cross-env` |
| Esperar que `node --run` execute `pre`/`post` | Hooks ignorados | Use `npm run` quando depender deles |
| Instalar a ferramenta globalmente | Versões divergentes entre máquinas | `devDependencies` + `.bin` |

## Vantagens e limitações

**Vantagens:** zero configuração extra, documentação viva do projeto, integração com CI.

**Limitações:** JSON sem comentários; shell diferente por SO; para pipelines complexos, ferramentas dedicadas (Make, Turborepo, Nx) são mais adequadas.

## Comparação com alternativas

| Ferramenta | Quando |
|---|---|
| Scripts npm | Maioria dos projetos |
| `node --run` | Execução rápida de scripts simples |
| Makefile | Times poliglotas; Unix |
| Turborepo / Nx | Monorepos com cache de tarefas |
| `npm-run-all2` / `concurrently` | Rodar scripts em paralelo/sequência de forma portável |

## Resumo

- `scripts` = comandos nomeados; `.bin` local no `PATH`.
- `pre`/`post` e scripts de ciclo de vida automatizam etapas.
- Argumentos após `--`; escreva scripts portáveis (de preferência em Node).

## Checklist de aprendizagem

- [ ] Criei scripts com hooks `pre`/`post` e verifiquei a ordem.
- [ ] Passei argumentos para um script com `--`.
- [ ] Li `npm_lifecycle_event` e `npm_package_version` dentro de um script.
- [ ] Sei as diferenças entre `npm run` e `node --run`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Scripts — npm Docs](https://docs.npmjs.com/cli/using-npm/scripts)
- [`npm run`](https://docs.npmjs.com/cli/commands/npm-run)
- [Node.js CLI — `--run`](https://nodejs.org/api/cli.html#--run)
