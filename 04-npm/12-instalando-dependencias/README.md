# 12 — Instalando dependências

> `npm install` em detalhe: dependências de produção, desenvolvimento, *peer* e opcionais; instalação local × global; `npx`; `npm ci`; como o Node encontra pacotes em `node_modules`; e o papel do `package-lock.json`.

[⬅ Aula anterior](../11-inicializando-projeto/README.md) · [Módulo 04](../README.md) · [Próxima aula ➡](../13-gerenciando-dependencias/README.md)

## Objetivos de aprendizagem

- Instalar pacotes com `npm install`, `--save-dev`, `--save-exact` e `--omit=dev`.
- Classificar dependências: `dependencies`, `devDependencies`, `peerDependencies`, `optionalDependencies`.
- Entender o `package-lock.json` e quando usar `npm ci`.
- Explicar o algoritmo de resolução de `node_modules` e a "árvore achatada" (*hoisting*).
- Usar `npx`/`npm exec` sem instalar globalmente.

## Pré-requisitos

- [Inicializando projetos](../11-inicializando-projeto/README.md).

## Introdução conceitual

Quando você executa `npm install express`, o npm:

1. consulta o registro e escolhe a versão mais alta que satisfaz o intervalo (`^5.1.0`);
2. resolve **recursivamente** as dependências de `express` (as *transitivas*);
3. baixa os tarballs (usando o cache em `~/.npm/_cacache`), verifica a integridade (hash SHA-512) e extrai em `node_modules/`;
4. executa *scripts de ciclo de vida* (`preinstall`, `install`, `postinstall`) dos pacotes — **código de terceiros rodando na sua máquina**;
5. atualiza `package.json` e grava a árvore exata no `package-lock.json`.

## Como funciona

### Tipos de dependência

| Campo | Instalada em produção? | Uso |
|---|---|---|
| `dependencies` | Sim | Necessária para rodar (express, pg) |
| `devDependencies` | Não (com `--omit=dev`) | Testes, lint, build (eslint, typescript) |
| `peerDependencies` | Fornecida pelo **projeto consumidor** | Plugins (`eslint-plugin-x` requer `eslint`); instaladas automaticamente desde o npm 7 |
| `optionalDependencies` | Se possível | Falha na instalação não interrompe (binários nativos opcionais) |

### Comandos

```bash
npm install                 # instala tudo do package.json (atualiza o lock se necessário)
npm install express         # adiciona em dependencies
npm install -D eslint       # adiciona em devDependencies
npm install -E zod          # versão exata (sem ^)
npm install pacote@2.3.1    # versão específica
npm ci                      # instalação limpa e EXATA a partir do lock (CI/produção)
npm ci --omit=dev           # sem devDependencies (imagem de produção)
npm uninstall lodash        # remove
npm ls express              # mostra onde/por que um pacote está na árvore
npm explain debug           # explica quem depende de um pacote
npx cowsay "oi"             # executa um binário sem instalar no projeto
npm install --ignore-scripts # não executa scripts de ciclo de vida
```

### `npm install` × `npm ci`

| | `npm install` | `npm ci` |
|---|---|---|
| Lê | `package.json` (+ lock) | **Somente** o lock |
| Altera o lock | Pode alterar | Nunca (falha se divergir do `package.json`) |
| `node_modules` existente | Reaproveita | Apaga e reinstala |
| Uso | Desenvolvimento | CI, Docker, produção |

### Resolução de módulos

Para `import 'express'` em `/app/src/routes/users.js`, o Node procura, em ordem:

```text
/app/src/routes/node_modules/express
/app/src/node_modules/express
/app/node_modules/express      ← normalmente encontrado aqui
/node_modules/express
```

O npm "achata" (*hoist*) a árvore: dependências transitivas sobem para o `node_modules` da raiz quando não há conflito de versões. Isso permite, **por acidente**, importar um pacote que você não declarou (*phantom dependency*) — ele pode desaparecer numa atualização. Declare tudo o que você importa.

## Sintaxe e principais características

```js
// Descobrir de onde um pacote seria carregado:
import.meta.resolve('express');                   // ESM (Node 20.6+ estável, síncrono)
createRequire(import.meta.url).resolve('express'); // CommonJS
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Onde o Node encontra `express`: `import.meta.resolve`, caminhos de busca e versão instalada. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Lê o `package-lock.json` da raiz: diretas × transitivas, dev × prod, integridade e licenças. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Detector de dependências não declaradas (*phantom*) e não usadas, analisando os `import`s do código. |

> Os exemplos usam o `node_modules` da raiz deste repositório. Rode `npm install` na raiz antes.

## Explicação linha por linha

Trecho de `02-exemplo-intermediario.js`:

```js
for (const [location, meta] of Object.entries(lock.packages)) { // 1
  if (location === '') continue;                                // 2
  const name = location.split('node_modules/').at(-1);          // 3
  if (meta.dev) dev++; else prod++;                             // 4
}
```

1. `packages` (lockfile v2/v3) mapeia **cada pasta instalada** para seus metadados: `version`, `resolved` (URL do tarball), `integrity` (hash), `dev`, `license`...
2. A chave `""` é o próprio projeto.
3. A chave é um caminho (`node_modules/a/node_modules/b`); o nome do pacote é o último segmento — inclusive com escopo (`@org/pkg`).
4. O npm marca com `dev: true` os pacotes usados apenas por `devDependencies` — exatamente o que `--omit=dev` deixa de fora.

## Casos de uso reais

- Dockerfile de produção com `npm ci --omit=dev` (imagem menor, menos superfície de ataque).
- Auditar licenças das dependências antes de distribuir um produto.
- Diagnosticar "por que esse pacote está instalado?" com `npm explain`.

## Boas práticas

- **Versione o `package-lock.json`**; use `npm ci` em CI e produção.
- Classifique corretamente `dependencies` × `devDependencies`.
- Prefira `npx`/`npm exec` a instalações globais; declare ferramentas como `devDependencies`.
- Considere `--ignore-scripts` em CI e avalie pacotes que executam `postinstall`.
- Antes de adicionar uma dependência, avalie: manutenção, downloads, número de transitivas, licença, alternativa nativa.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Não versionar o lock | "Funciona na minha máquina" | Commitar `package-lock.json` |
| Commitar `node_modules` | Repositório gigante, binários de outra plataforma | `.gitignore` |
| `sudo npm install -g` | Problemas de permissão, risco de segurança | nvm/fnm ou `npx` |
| Importar dependência não declarada | Quebra em atualizações | Declarar no `package.json` |
| `ERESOLVE` (conflito de peer) | Instalação falha | Ajustar versões; `--legacy-peer-deps` só como paliativo consciente |

## Vantagens e limitações

**Vantagens:** acesso a milhões de pacotes; instalação reprodutível com lock; cache local.

**Limitações:** árvores profundas e pesadas; riscos de cadeia de suprimentos (*supply chain*): typosquatting, pacotes comprometidos, scripts de instalação.

## Comparação com alternativas

| | npm | pnpm | Yarn Berry |
|---|---|---|---|
| Layout | `node_modules` achatado | Links para *store* global; estrito | Plug'n'Play (sem `node_modules`) ou `node_modules` |
| Phantom deps | Possíveis | Bloqueadas | Bloqueadas (PnP) |
| Espaço em disco | Maior | Menor | Menor |

## Resumo

- `dependencies` para rodar, `devDependencies` para desenvolver.
- Lock versionado + `npm ci` = instalações idênticas.
- O Node procura pacotes subindo diretórios em `node_modules`; declare tudo o que importa.

## Checklist de aprendizagem

- [ ] Sei a diferença entre `npm install` e `npm ci`.
- [ ] Classifiquei as dependências de um projeto real.
- [ ] Usei `npm ls`/`npm explain` para entender a árvore.
- [ ] Sei o que é uma *phantom dependency*.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [`npm install`](https://docs.npmjs.com/cli/commands/npm-install)
- [`npm ci`](https://docs.npmjs.com/cli/commands/npm-ci)
- [`npm exec` / `npx`](https://docs.npmjs.com/cli/commands/npm-exec)
- [package-lock.json](https://docs.npmjs.com/cli/configuring-npm/package-lock-json)
- [Folders (node_modules)](https://docs.npmjs.com/cli/configuring-npm/folders)
- [Node.js — Loading from node_modules folders](https://nodejs.org/api/modules.html#loading-from-node_modules-folders)
