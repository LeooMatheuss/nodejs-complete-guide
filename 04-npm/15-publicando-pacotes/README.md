# 15 — Publicando pacotes

> Preparar, empacotar e publicar uma biblioteca no npm: o que entra no pacote (`files`, `.npmignore`), `npm pack`, `npm version`, `npm publish` (com `--dry-run`, `--access`, `--tag`, `--provenance`), escopos, *dist-tags*, depreciação e segurança da conta.

[⬅ Aula anterior](../14-scripts-npm/README.md) · [Módulo 04](../README.md) · [Próximo módulo ➡](../../05-expressjs/README.md)

## Objetivos de aprendizagem

- Controlar o conteúdo publicado com `files` e verificar com `npm pack --dry-run`.
- Versionar com `npm version patch|minor|major` (commit + tag Git).
- Publicar pacotes públicos e com escopo (`--access public`) e usar *dist-tags* (`latest`, `next`).
- Conhecer a política de despublicação e preferir `npm deprecate`.
- Proteger a conta: 2FA, tokens granulares, *provenance* via CI.

## Pré-requisitos

- [Inicializando projetos](../11-inicializando-projeto/README.md) (`exports`, `files`), [SemVer](../13-gerenciando-dependencias/README.md) e [scripts](../14-scripts-npm/README.md).

## Introdução conceitual

Publicar é **distribuir código que outras pessoas vão executar com acesso total às máquinas delas**. Por isso: publique só o necessário, siga SemVer à risca e proteja a conta como um ativo de produção.

> ⚠ Este repositório **não publica** nenhum pacote. Os exemplos usam `npm pack` (local) e `--dry-run`. Para publicar de verdade você precisa de uma conta no npmjs.com e de autorização consciente.

## Como funciona

### Fluxo típico

```bash
npm whoami                       # conferir a conta (após npm login)
npm pack --dry-run               # o que SERIA publicado (lista + tamanho)
npm test                         # (ou via prepublishOnly)
npm version minor -m "release: v%s"  # 1.2.0 → 1.3.0, commit e tag v1.3.0
npm publish --dry-run            # simula a publicação
npm publish --access public      # obrigatório na 1ª publicação de pacote com escopo público
git push --follow-tags
```

### O que entra no pacote

1. Sempre incluídos: `package.json`, `README*`, `LICENSE*`, o arquivo de `main`/`bin`.
2. Se houver `files`: **somente** o que estiver listado (whitelist — recomendado).
3. Sem `files`: tudo, exceto o que `.npmignore` (ou, na falta dele, `.gitignore`) exclui.
4. Sempre excluídos: `.git`, `node_modules`, `.npmrc`, `package-lock.json` (de pacotes), entre outros.

### Dist-tags

| Tag | Uso |
|---|---|
| `latest` | Padrão de `npm install pkg` |
| `next`, `beta`, `rc` | Pré-lançamentos: `npm publish --tag next` → `npm install pkg@next` |

### Despublicar × depreciar

| Ação | Quando |
|---|---|
| `npm deprecate pkg@"<1.2.0" "use 1.2+ (correção de segurança)"` | **Preferível**: avisa quem instala, sem quebrar ninguém |
| `npm unpublish pkg@1.2.3` | Permitido apenas sob as regras da política do npm (ex.: janela de 72 horas e ausência de dependentes); versões despublicadas não podem ser reutilizadas |

### Segurança

- **2FA** obrigatório para publicação (`npm profile enable-2fa auth-and-writes`).
- Em CI, use **tokens granulares** (escopo e validade limitados) ou *trusted publishing* via OIDC, quando disponível no seu provedor.
- `npm publish --provenance` (em CI compatível, como GitHub Actions) vincula o pacote ao commit e ao workflow que o gerou — consumidores podem verificar a origem.
- Nunca commite `.npmrc` com `//registry.npmjs.org/:_authToken=...`.

## Sintaxe e principais características

`package.json` de uma biblioteca pronta para publicação:

```json
{
  "name": "@seu-usuario/money-format",
  "version": "1.0.0",
  "type": "module",
  "exports": { ".": "./src/index.js" },
  "files": ["src"],
  "engines": { "node": ">=20" },
  "license": "MIT",
  "repository": { "type": "git", "url": "git+https://github.com/seu-usuario/money-format.git" },
  "scripts": { "test": "node --test", "prepublishOnly": "npm test" },
  "publishConfig": { "access": "public" }
}
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | `npm pack --dry-run --json` na biblioteca [my-lib](examples/my-lib/): arquivos incluídos e tamanho. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Checklist de pré-publicação automatizado (campos, `files`, testes, segredos). |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Gera o tarball com `npm pack` e lê seu conteúdo com `zlib` + parser de cabeçalhos TAR em Node puro. |
| [my-lib/](examples/my-lib/) | Apoio | Biblioteca didática (`formatBRL`) com testes e um arquivo que **não** deve ser publicado. |

> Os exemplos executam `npm pack`, que é local (não acessa o registro nem publica nada).

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js` (leitura de TAR):

```js
for (let offset = 0; offset + 512 <= tar.length; ) {
  const header = tar.subarray(offset, offset + 512);             // 1
  const name = header.toString('utf8', 0, 100).replace(/\0.*$/s, ''); // 2
  if (!name) break;                                              // 3
  const size = parseInt(header.toString('utf8', 124, 136).trim(), 8); // 4
  entries.push({ name, size });
  offset += 512 + Math.ceil(size / 512) * 512;                   // 5
}
```

1. O formato TAR é uma sequência de blocos de 512 bytes: um cabeçalho seguido do conteúdo.
2. O nome do arquivo ocupa os primeiros 100 bytes, terminado por bytes nulos.
3. Dois blocos zerados marcam o fim do arquivo.
4. O tamanho fica nos bytes 124–135, em **octal** (por isso a base 8).
5. Avança o cabeçalho e o conteúdo arredondado para múltiplos de 512.

Todo pacote npm é um `.tgz`: um TAR comprimido com gzip, com os arquivos dentro de `package/`.

## Casos de uso reais

- Compartilhar utilitários entre projetos da empresa (registro privado ou escopo `@empresa`).
- Publicar uma biblioteca open source a partir de um workflow de CI com *provenance*.
- Lançar versões beta com `--tag next` sem afetar quem usa `latest`.

## Boas práticas

- Use `files` (whitelist) e confira com `npm pack --dry-run` antes de toda publicação.
- `prepublishOnly` com testes; publique a partir do CI, não da máquina pessoal.
- Siga SemVer; documente mudanças no `CHANGELOG.md`.
- Ative 2FA e use tokens granulares com validade curta.
- Prefira `npm deprecate` a `npm unpublish`.
- Inclua `README`, `LICENSE`, `repository`, `engines` e `exports`.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Publicar sem `files` | Testes, `.env`, fontes privadas vão junto | `files` + `npm pack --dry-run` |
| `402 Payment Required` em pacote com escopo | Escopo é privado por padrão | `--access public` ou `publishConfig.access` |
| `403` "cannot publish over previously published version" | Versão já existe (mesmo despublicada) | `npm version patch` |
| Quebra de API em minor | Usuários quebram com `^` | Respeitar SemVer; major para quebras |
| Token no repositório | Conta comprometida | Revogar o token; usar segredos do CI |

## Vantagens e limitações

**Vantagens:** distribuição global imediata, versionamento e dist-tags, integração com todo o ecossistema.

**Limitações:** nomes são permanentes e disputados (*typosquatting*); despublicação restrita; manutenção e segurança tornam-se responsabilidade contínua.

## Comparação com alternativas

| Opção | Quando |
|---|---|
| Registro público npm | Open source |
| GitHub Packages / registros privados (Verdaccio, Artifactory, AWS CodeArtifact) | Pacotes internos |
| Dependência via Git (`github:user/repo#tag`) | Testes rápidos; sem versionamento do registro |
| Workspaces (monorepo) | Compartilhar código entre pacotes do mesmo repositório sem publicar |

## Resumo

- Publique pouco e conscientemente: `files` + `npm pack --dry-run`.
- `npm version` + `npm publish` (com `--access`, `--tag`, `--provenance` quando aplicável).
- Proteja a conta (2FA, tokens granulares) e prefira `deprecate` a `unpublish`.

## Checklist de aprendizagem

- [ ] Conferi o conteúdo de um pacote com `npm pack --dry-run`.
- [ ] Sei o que `npm version minor` faz no `package.json` e no Git.
- [ ] Sei quando usar `--access public` e `--tag next`.
- [ ] Conheço as regras de `unpublish` e a alternativa `deprecate`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Creating and publishing scoped public packages](https://docs.npmjs.com/creating-and-publishing-scoped-public-packages)
- [`npm publish`](https://docs.npmjs.com/cli/commands/npm-publish)
- [`npm pack`](https://docs.npmjs.com/cli/commands/npm-pack)
- [`npm version`](https://docs.npmjs.com/cli/commands/npm-version)
- [npm Unpublish Policy](https://docs.npmjs.com/policies/unpublish)
- [Generating provenance statements](https://docs.npmjs.com/generating-provenance-statements)
- [Configuring two-factor authentication](https://docs.npmjs.com/configuring-two-factor-authentication)
