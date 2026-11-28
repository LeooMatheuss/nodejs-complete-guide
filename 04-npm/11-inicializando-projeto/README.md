# 11 — O que é o NPM e como inicializar um projeto

> O ecossistema npm (registro, CLI e site), o comando `npm init` e a anatomia do `package.json`: metadados, `type`, `exports`, `engines`, `scripts` e campos de dependências.

[⬅ Módulo 04](../README.md) · [Próxima aula ➡](../12-instalando-dependencias/README.md)

## Objetivos de aprendizagem

- Diferenciar **registro npm**, **CLI npm** e **site npmjs.com**.
- Criar um projeto com `npm init` / `npm init -y` / `npm init <inicializador>`.
- Explicar cada campo importante do `package.json`.
- Definir pontos de entrada com `exports` (e por que `main` não basta).
- Validar um `package.json` programaticamente.

## Pré-requisitos

- [Primeiros passos](../../01-fundamentos/03-primeiros-passos/README.md) (ESM × CommonJS).

## Introdução conceitual

O **npm** é três coisas:

1. **Registro** (`registry.npmjs.org`): banco público de pacotes — o maior repositório de software do mundo.
2. **CLI** (`npm`): ferramenta instalada junto com o Node para instalar, publicar e executar scripts.
3. **Site** (npmjs.com): busca, documentação e gerenciamento de contas e organizações.

Um **pacote** é um diretório (ou tarball) com um `package.json`. Um **módulo** é qualquer arquivo/diretório que pode ser carregado com `import`/`require`. Todo projeto Node começa com um `package.json`, mesmo que nunca seja publicado.

## Como funciona

```bash
npm init            # perguntas interativas
npm init -y         # aceita os padrões
npm init vite@latest meu-app   # executa o pacote "create-vite" (inicializador)
npm pkg set type=module        # edita o package.json pela CLI
npm pkg get name version       # lê campos
```

### Campos essenciais

| Campo | Para quê |
|---|---|
| `name` | Identificador (minúsculas, sem espaços; pode ter escopo `@org/nome`) |
| `version` | SemVer (`MAJOR.MINOR.PATCH`) — ver [aula 13](../13-gerenciando-dependencias/README.md) |
| `description`, `keywords`, `author`, `license`, `repository`, `homepage`, `bugs` | Metadados (aparecem no npmjs.com) |
| `private: true` | **Impede publicação acidental** — use em aplicações |
| `type` | `"module"` (ESM) ou `"commonjs"` para arquivos `.js` |
| `exports` | Pontos de entrada públicos do pacote (encapsula arquivos internos) |
| `main` | Ponto de entrada legado (usado se não houver `exports`) |
| `bin` | Comandos executáveis instalados com o pacote |
| `files` | Lista de arquivos incluídos na publicação (whitelist) |
| `engines` | Versões de Node suportadas |
| `scripts` | Comandos (`npm run <nome>`) — [aula 14](../14-scripts-npm/README.md) |
| `dependencies` / `devDependencies` / `peerDependencies` / `optionalDependencies` | Dependências — [aula 12](../12-instalando-dependencias/README.md) |
| `overrides` | Forçar versão de dependências transitivas |
| `workspaces` | Monorepo com vários pacotes |
| `packageManager` | Gerenciador e versão esperados (usado pelo Corepack) |

### `exports`

```json
{
  "exports": {
    ".": { "import": "./dist/index.js", "require": "./dist/index.cjs" },
    "./utils": "./dist/utils.js",
    "./package.json": "./package.json"
  }
}
```

Com `exports`, **apenas** os caminhos listados podem ser importados: `import x from 'pkg/dist/interno.js'` falha com `ERR_PACKAGE_PATH_NOT_EXPORTED`. Isso permite refatorar a estrutura interna sem quebrar usuários.

## Sintaxe e principais características

Um `package.json` mínimo e recomendado para uma **aplicação**:

```json
{
  "name": "minha-api",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=22" },
  "scripts": { "start": "node src/server.js", "test": "node --test" }
}
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Lê e resume o `package.json` deste repositório. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Validador de `package.json` (nome, versão, `private`, `engines`, `exports`). |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Resolução de `exports` condicional: qual arquivo seria carregado para `import` × `require`. |
| [sample-package/](examples/sample-package/) | Apoio | Pacote de exemplo com `exports`, `bin` e `files`. |

## Explicação linha por linha

Trecho de `02-exemplo-intermediario.js`:

```js
const NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/; // 1
if (!NAME.test(pkg.name) || pkg.name.length > 214) errors.push('name inválido');  // 2
if (!pkg.private && !pkg.files) warnings.push('sem "files": tudo será publicado'); // 3
```

1. Regra de nomes do npm: minúsculas, pode começar com escopo `@org/`, não pode começar com `.` ou `_` e não pode ter espaços.
2. O npm limita o nome a 214 caracteres.
3. Sem `private` e sem `files`, um `npm publish` envia **todo** o diretório (exceto o que `.npmignore`/`.gitignore` excluem) — risco de vazar arquivos.

## Casos de uso reais

- Iniciar uma API, uma CLI ou uma biblioteca.
- Padronizar projetos de uma equipe com um inicializador próprio (`npm init @minha-org`).
- Auditar `package.json` em CI (licença, `engines`, `private`).

## Boas práticas

- Aplicações: `"private": true`.
- Declare `"type"` explicitamente e `engines` coerente com o `.nvmrc`.
- Bibliotecas: use `exports` e `files`; inclua `license` e `repository`.
- Use `npm pkg set/get` em scripts em vez de editar JSON com `sed`.
- Mantenha o `package.json` legível (o npm o reescreve formatado).

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Esquecer `private: true` | Publicação acidental de código interno | Adicionar o campo |
| Nome com maiúsculas/espaços | `npm install`/`publish` falham | Seguir a regra de nomes |
| `type` ausente com sintaxe ESM | Detecção automática (mais lenta) ou erro em versões antigas | Declarar `type` |
| `exports` incompleto | Usuários recebem `ERR_PACKAGE_PATH_NOT_EXPORTED` | Exportar todos os caminhos públicos (incluindo `./package.json` se necessário) |
| JSON com comentário ou vírgula final | `EJSONPARSE` | JSON estrito |

## Vantagens e limitações

**Vantagens:** padrão universal do ecossistema; um único arquivo descreve metadados, dependências e automações.

**Limitações:** JSON não aceita comentários; muitos campos com semântica sutil (`main` × `exports`, `module` não oficial).

## Comparação com alternativas

| Ferramenta | Observação |
|---|---|
| **npm** | Vem com o Node; padrão |
| **pnpm** | Armazena pacotes uma vez em disco (links), muito rápido, estrito com dependências não declaradas |
| **Yarn** (Berry) | Plug'n'Play, workspaces maduros |
| **Corepack** | Gerencia a versão de Yarn/pnpm pelo campo `packageManager` (incluído no Node 22; planejado para deixar de ser embutido em versões futuras) |

## Resumo

- npm = registro + CLI + site.
- `package.json` é o contrato do projeto: metadados, módulos, dependências, scripts.
- `private`, `type`, `engines`, `exports` e `files` evitam a maioria dos problemas.

## Checklist de aprendizagem

- [ ] Criei um projeto com `npm init -y` e ajustei os campos com `npm pkg set`.
- [ ] Sei explicar `exports` e o erro `ERR_PACKAGE_PATH_NOT_EXPORTED`.
- [ ] Sei por que aplicações devem ter `private: true`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [About npm](https://docs.npmjs.com/about-npm)
- [package.json — documentação do npm](https://docs.npmjs.com/cli/configuring-npm/package-json)
- [`npm init`](https://docs.npmjs.com/cli/commands/npm-init)
- [`npm pkg`](https://docs.npmjs.com/cli/commands/npm-pkg)
- [Node.js — Packages (`exports`, `type`)](https://nodejs.org/api/packages.html)
- [An introduction to the npm package manager — nodejs.org/learn](https://nodejs.org/en/learn/getting-started/an-introduction-to-the-npm-package-manager)
