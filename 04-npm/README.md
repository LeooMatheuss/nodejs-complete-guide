# Módulo 04 — NPM

> O gerenciador de pacotes do Node.js: criar projetos, instalar e classificar dependências, entender o lockfile, versionamento semântico, scripts, auditoria de segurança, atualização e publicação de pacotes.

[⬅ Módulo anterior](../03-modulos-principais-nodejs/README.md) · [Início](../README.md) · [Próximo módulo ➡](../05-expressjs/README.md)

## Aulas

| # | Aula | Principais temas |
|---|---|---|
| 11 | [O que é o NPM e inicialização de projetos](11-inicializando-projeto/README.md) | Registro/CLI/site, `npm init`, `package.json`, `type`, `exports`, `files`, `engines` |
| 12 | [Instalando dependências](12-instalando-dependencias/README.md) | `dependencies`/`devDependencies`/`peer`/`optional`, `npm ci`, `npx`, resolução de `node_modules`, lockfile |
| 13 | [Gerenciando dependências](13-gerenciando-dependencias/README.md) | SemVer, intervalos, `npm outdated`/`update`, `npm audit`, `overrides`, `dedupe` |
| 14 | [Scripts npm](14-scripts-npm/README.md) | `npm run`, `pre`/`post`, ciclo de vida, variáveis `npm_*`, `node --run`, portabilidade |
| 15 | [Publicando pacotes](15-publicando-pacotes/README.md) | `npm pack`, `npm version`, `npm publish`, escopos, dist-tags, `deprecate`, 2FA, provenance |

## Mapa de conteúdos

| Tópico solicitado | Onde está |
|---|---|
| O que é NPM / inicialização / package.json | [Aula 11](11-inicializando-projeto/README.md) |
| package-lock.json / instalação / dependências de desenvolvimento | [Aula 12](12-instalando-dependencias/README.md) |
| Versionamento semântico (SemVer) / atualização / `npm audit` | [Aula 13](13-gerenciando-dependencias/README.md) |
| Scripts | [Aula 14](14-scripts-npm/README.md) |
| Publicação / npm registry | [Aula 15](15-publicando-pacotes/README.md) |
| Boas práticas de gerenciamento de dependências | Seções "Boas práticas" das aulas 12, 13 e 15 |

> **Nenhum exemplo publica pacotes nem acessa a sua conta.** Os exemplos usam `npm pack` (local), `--dry-run` e dados fictícios (claramente identificados) para relatórios de `outdated`/`audit`.

## Pré-requisitos

[Módulo 01](../01-fundamentos/README.md) (ESM × CommonJS) e noções de linha de comando.
