# 02 — Instalação e configuração

> Como instalar o Node.js de forma reproduzível, escolher a versão certa (LTS × Current), alternar entre versões por projeto e configurar o runtime com flags, `NODE_OPTIONS` e arquivos `.env`.

[⬅ Aula anterior](../01-introducao-nodejs/README.md) · [Módulo 01](../README.md) · [Próxima aula ➡](../03-primeiros-passos/README.md)

## Objetivos de aprendizagem

- Entender o calendário de versões do Node.js (**Current**, **Active LTS**, **Maintenance LTS**).
- Instalar o Node com um **gerenciador de versões** e fixar a versão por projeto (`.nvmrc`, `engines`).
- Conhecer as principais flags de linha de comando e a variável `NODE_OPTIONS`.
- Carregar variáveis de ambiente de arquivos `.env` com recursos **nativos** (`--env-file`, `process.loadEnvFile`).

## Pré-requisitos

- [Introdução ao Node.js](../01-introducao-nodejs/README.md).
- Acesso a um terminal com permissão para instalar software.

## Introdução conceitual

O Node.js lança uma versão *major* a cada seis meses. **Versões pares** (18, 20, 22, 24...) tornam-se **LTS** (*Long Term Support*) em outubro do ano de lançamento e recebem correções por cerca de 30 meses. **Versões ímpares** (19, 21, 23...) nunca viram LTS e têm vida curta.

| Fase | Significado | Uso recomendado |
|---|---|---|
| **Current** | Versão mais nova, recebe recursos novos | Experimentar recursos, testar compatibilidade |
| **Active LTS** | Estável, recebe correções e backports selecionados | **Produção** |
| **Maintenance LTS** | Apenas correções críticas e de segurança | Produção legada, planejar migração |
| **End-of-Life** | Sem correções | Não usar |

> O calendário oficial e atualizado fica em <https://nodejs.org/en/about/previous-releases> e <https://github.com/nodejs/Release>. Consulte-o antes de escolher a versão: este repositório foi validado com **Node.js 22 LTS**.

## Como funciona

### Formas de instalação

| Forma | Prós | Contras |
|---|---|---|
| Instalador oficial (nodejs.org) | Simples | Uma versão global por vez; troca manual |
| Gerenciador do SO (apt, brew, winget) | Integrado ao sistema | Versões às vezes desatualizadas; pacotes de distros podem diferir |
| **Gerenciador de versões** (nvm, fnm, Volta, nvm-windows) | Várias versões lado a lado; versão por projeto | Mais uma ferramenta para aprender |
| Contêiner (imagem oficial `node`) | Ambiente idêntico em dev/CI/produção | Exige Docker |

**Recomendação deste guia:** use um gerenciador de versões em desenvolvimento e contêineres ou a imagem oficial em produção.

### Exemplo com nvm (Linux/macOS)

```bash
# Instale o nvm seguindo as instruções oficiais: https://github.com/nvm-sh/nvm
nvm install --lts        # instala a LTS mais recente
nvm use 22               # ativa a linha 22 nesta sessão do terminal
nvm alias default 22     # define a versão padrão para novos terminais
node -v && npm -v        # confere as versões
```

### Fixando a versão por projeto

```bash
echo "22" > .nvmrc       # nvm use (sem argumento) lê este arquivo
```

```json
// package.json — documenta (e o npm pode reforçar) a versão suportada
{ "engines": { "node": ">=22.0.0" } }
```

Com `engine-strict=true` no `.npmrc`, o `npm install` falha se a versão não satisfizer `engines`.

### Configurando o runtime

```bash
node --watch app.js                    # reinicia ao salvar (estável desde v22.0)
node --env-file=.env app.js            # carrega .env antes de executar (v20.6+)
node --max-old-space-size=4096 app.js  # limite do heap do V8 em MB
NODE_OPTIONS="--enable-source-maps" node app.js  # flags via variável de ambiente
node --run test                        # executa script do package.json sem npm (v22+)
```

## Sintaxe e principais características

- `process.version` → `"v22.x.y"`; `process.versions.node` → `"22.x.y"`.
- `process.execArgv` → flags passadas ao **Node** (antes do nome do script).
- `process.argv` → argumentos passados ao **script** (depois do nome do script).
- `process.loadEnvFile(path)` (v20.12+/v21.7+) → carrega um `.env` programaticamente.
- `util.parseEnv(string)` (v20.12+/v21.7+) → interpreta o conteúdo de um `.env` sem alterar `process.env`.

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Lê `.nvmrc` e `engines` do projeto e compara com a versão em execução. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Diferença entre `execArgv`, `argv` e `NODE_OPTIONS`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Carrega `.env` com `util.parseEnv`/`process.loadEnvFile` sem dependências. |

```bash
node examples/02-exemplo-intermediario.js --modo=teste
node --env-file=examples/.env.example examples/03-exemplo-avancado.js
```

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
const content = await readFile(envPath, 'utf8'); // 1
const parsed = parseEnv(content);                // 2
for (const [k, v] of Object.entries(parsed)) {   // 3
  if (!(k in process.env)) process.env[k] = v;   // 4
}
```

1. Lê o arquivo como texto; `utf8` evita receber um `Buffer`.
2. `util.parseEnv` interpreta `CHAVE=valor`, comentários (`#`) e aspas — o mesmo parser usado por `--env-file`.
3. Percorre os pares encontrados.
4. **Não sobrescreve** variáveis que já existem no ambiente: o ambiente real (definido pelo servidor, CI ou contêiner) deve ter prioridade sobre o arquivo de desenvolvimento. `--env-file` e `process.loadEnvFile` seguem essa mesma regra.

## Casos de uso reais

- Equipe com projetos em versões diferentes do Node (um legado na 18, um novo na 22): `.nvmrc` por projeto.
- Pipeline de CI que testa uma matriz de versões (`20.x`, `22.x`).
- Aumentar o heap para um processo de build pesado (`--max-old-space-size`).
- Carregar segredos locais de `.env` em desenvolvimento, enquanto em produção eles vêm do orquestrador.

## Boas práticas

- **Nunca** versione `.env` com segredos; versione um `.env.example` sem valores sensíveis.
- Fixe a versão do Node em três lugares coerentes: `.nvmrc`, `engines` e a imagem Docker/CI.
- Atualize dentro da mesma linha LTS com frequência (correções de segurança).
- Evite `sudo npm install -g`; gerenciadores de versão instalam no diretório do usuário.

## Erros comuns e como evitá-los

| Erro | Consequência | Como evitar |
|---|---|---|
| Usar versão ímpar em produção | Fim de suporte em poucos meses | Use apenas LTS |
| Colocar flags depois do script (`node app.js --watch`) | A flag vai para `process.argv` do script, não para o Node | Flags do Node vêm **antes** do nome do arquivo |
| Confiar que `.env` sobrescreve o ambiente | O ambiente real tem prioridade | Entenda a precedência; use valores diferentes em cada ambiente |
| `EACCES` ao instalar global | Instalação global em diretório do sistema | Use nvm/fnm/Volta |

## Vantagens e limitações

- **Gerenciadores de versão**: isolamento e reprodutibilidade, mas cada um tem sua sintaxe e integração com o shell.
- **`--env-file` nativo**: zero dependências; porém não faz expansão de variáveis (`${VAR}`) como algumas bibliotecas, e o suporte a recursos varia entre versões — confira a documentação da sua versão.

## Comparação com alternativas

| Necessidade | Nativo | Biblioteca/ferramenta |
|---|---|---|
| Carregar `.env` | `--env-file`, `process.loadEnvFile` | `dotenv` (útil em versões antigas ou para expansão de variáveis) |
| Reiniciar ao salvar | `node --watch` | `nodemon` (mais opções de configuração) |
| Rodar scripts | `node --run` | `npm run` (suporta *pre/post* scripts e mais variáveis) |
| Trocar versão | — | nvm, fnm (rápido, em Rust), Volta (fixa por projeto automaticamente) |

## Resumo

- Produção = **LTS par**. Consulte o calendário oficial.
- Gerenciador de versões + `.nvmrc` + `engines` = ambiente reproduzível.
- Flags do Node vêm antes do script; `NODE_OPTIONS` aplica flags via ambiente.
- `.env` nativo: `--env-file` e `process.loadEnvFile`; o ambiente real tem prioridade.

## Checklist de aprendizagem

- [ ] Sei a diferença entre Current, Active LTS e Maintenance LTS.
- [ ] Instalei o Node por um gerenciador de versões e criei um `.nvmrc`.
- [ ] Sei a diferença entre `process.argv` e `process.execArgv`.
- [ ] Carreguei um `.env` sem usar dependências externas.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Download e instalação — nodejs.org](https://nodejs.org/en/download)
- [Previous Releases (calendário de versões)](https://nodejs.org/en/about/previous-releases)
- [Command-line API](https://nodejs.org/api/cli.html)
- [`process.loadEnvFile`](https://nodejs.org/api/process.html#processloadenvfilepath)
- [`util.parseEnv`](https://nodejs.org/api/util.html#utilparseenvcontent)
- [nvm — Node Version Manager](https://github.com/nvm-sh/nvm)
