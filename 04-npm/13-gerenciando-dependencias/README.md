# 13 — Gerenciando dependências: SemVer, atualizações e `npm audit`

> Versionamento semântico (SemVer), intervalos de versão (`^`, `~`, `>=`, `||`), como atualizar com segurança (`npm outdated`, `npm update`), auditar vulnerabilidades (`npm audit`), forçar versões transitivas (`overrides`) e manter a árvore saudável.

[⬅ Aula anterior](../12-instalando-dependencias/README.md) · [Módulo 04](../README.md) · [Próxima aula ➡](../14-scripts-npm/README.md)

## Objetivos de aprendizagem

- Ler e comparar versões SemVer, inclusive pré-lançamentos (`1.0.0-beta.2`).
- Interpretar intervalos: `^1.2.3`, `~1.2.3`, `1.x`, `>=1.2 <2`, `1.2.3 - 2.0.0`, `||`.
- Planejar atualizações (patch → minor → major) com `npm outdated`/`npm update`.
- Ler um relatório de `npm audit` e decidir a ação (corrigir, substituir, aceitar risco documentado).
- Usar `overrides`, `npm dedupe` e `npm prune`.

## Pré-requisitos

- [Instalando dependências](../12-instalando-dependencias/README.md).

## Introdução conceitual

**SemVer** (`MAJOR.MINOR.PATCH`) é um **contrato** de comunicação entre autores e usuários de um pacote:

| Incremento | Significa | Exemplo |
|---|---|---|
| MAJOR | Mudança **incompatível** na API | `4.21.0 → 5.0.0` |
| MINOR | Funcionalidade nova **compatível** | `5.0.0 → 5.1.0` |
| PATCH | Correção compatível | `5.1.0 → 5.1.1` |
| Pré-lançamento | Instável, ordenado antes da versão final | `5.0.0-beta.1 < 5.0.0` |

> Versões `0.y.z` são consideradas instáveis: qualquer mudança pode quebrar. Por isso `^0.2.3` só aceita `0.2.x`.

## Como funciona

### Intervalos

| Intervalo | Aceita | Racional |
|---|---|---|
| `1.2.3` | Exatamente 1.2.3 | Controle total; atualizações manuais |
| `^1.2.3` | `>=1.2.3 <2.0.0` | **Padrão do npm**: aceita minor e patch |
| `^0.2.3` | `>=0.2.3 <0.3.0` | Em 0.x o "minor" é tratado como major |
| `~1.2.3` | `>=1.2.3 <1.3.0` | Só patches |
| `1.x` / `1` | `>=1.0.0 <2.0.0` | |
| `>=1.2.0 <1.5.0` | Intervalo explícito | |
| `1.2.3 - 2.3.4` | `>=1.2.3 <=2.3.4` | Hífen inclusivo |
| `^1.0.0 \|\| ^2.0.0` | Qualquer um dos dois | Peer deps que suportam duas majors |
| `*` / `latest` | Qualquer coisa | **Evitar** |

O intervalo fica no `package.json`; a versão **exata** instalada fica no `package-lock.json`. Por isso o lock é o que garante reprodutibilidade.

### Ciclo de atualização

```bash
npm outdated                    # Current (instalada) × Wanted (máx. no intervalo) × Latest
npm update                      # atualiza até "Wanted" (respeita o intervalo) e o lock
npm install express@latest      # sobe de major conscientemente (leia o changelog!)
npm audit                       # vulnerabilidades conhecidas na árvore
npm audit fix                   # aplica correções compatíveis com os intervalos
npm audit fix --force           # pode subir majors: revisar com cuidado
npm dedupe                      # reduz duplicatas na árvore
npm prune                       # remove pacotes extras não declarados
```

### `overrides`

Quando uma dependência **transitiva** tem uma vulnerabilidade e o pacote intermediário ainda não lançou correção:

```json
{ "overrides": { "cookie": "^0.7.0" } }
```

Use com parcimônia, documente o motivo e remova quando o pacote intermediário atualizar.

## Sintaxe e principais características

| Severidade (`npm audit`) | Ação sugerida |
|---|---|
| critical / high | Corrigir antes do próximo deploy |
| moderate | Planejar correção; avaliar se o código vulnerável é alcançável |
| low | Corrigir na rotina de manutenção |

Nem todo alerta é explorável no seu contexto (ex.: vulnerabilidade em uma ferramenta de desenvolvimento que nunca roda em produção) — mas a decisão deve ser **consciente e registrada**.

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Parser e comparador SemVer (incluindo pré-lançamentos) e ordenação de versões. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Implementação didática de `satisfies` para `^`, `~`, `x`, comparadores, hífen e `\|\|`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Plano de atualização a partir de saídas de `npm outdated --json` e `npm audit --json` (fixtures). |
| [fixtures/](examples/fixtures/) | Apoio | Exemplos de saída JSON das duas ferramentas (dados fictícios no formato real). |

> Os relatórios em `fixtures/` são **fictícios**, criados para o exemplo, no formato gerado pelo npm 10. Para ver os dados reais do seu projeto: `npm outdated --json` e `npm audit --json`.

## Explicação linha por linha

Trecho de `02-exemplo-intermediario.js`:

```js
function caretRange(v) {                                          // ^1.2.3
  const [major, minor, patch] = v;
  if (major > 0) return [`>=${major}.${minor}.${patch}`, `<${major + 1}.0.0`];   // 1
  if (minor > 0) return [`>=0.${minor}.${patch}`, `<0.${minor + 1}.0`];          // 2
  return [`>=0.0.${patch}`, `<0.0.${patch + 1}`];                                // 3
}
```

1. Caso comum: permite tudo até a próxima major.
2. Em `0.x`, o "primeiro número não zero" é tratado como major: `^0.2.3` → `<0.3.0`.
3. `^0.0.3` aceita **apenas** `0.0.3`.

## Casos de uso reais

- Rotina semanal/mensal de atualização de dependências com testes automatizados.
- Bloquear deploy quando `npm audit --audit-level=high` falhar no CI.
- Corrigir uma vulnerabilidade transitiva com `overrides` enquanto o pacote intermediário não publica correção.

## Boas práticas

- Mantenha o **lock versionado**; atualize em PRs pequenos e testados.
- Separe atualizações de patch/minor (frequentes, automáticas) de majors (planejadas, com leitura do changelog/guia de migração).
- Automatize com **Dependabot** ou **Renovate**.
- Rode `npm audit` no CI e trate os achados por severidade e alcançabilidade.
- Prefira menos dependências: cada uma é código de terceiros com acesso total ao seu processo.
- Publicando pacotes: siga SemVer à risca — usuários confiam no `^`.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| `npm audit fix --force` sem revisar | Majors instaladas silenciosamente; app quebra | Rodar sem `--force`, revisar o diff do lock |
| Atualizar tudo de uma vez | Difícil achar a causa de uma regressão | Atualizações incrementais |
| Ignorar o lock no PR | Versões diferentes entre ambientes | Revisar e commitar o lock |
| Confundir intervalo com versão instalada | "Mas o package.json diz ^5.0.0!" | Ver `npm ls` / lock |
| `overrides` esquecidos | Versões antigas fixadas para sempre | Documentar e revisar periodicamente |

## Vantagens e limitações

**Vantagens:** SemVer + intervalos permitem receber correções automaticamente; `npm audit` usa a base de avisos do GitHub (*GitHub Advisory Database*).

**Limitações:** SemVer depende da disciplina dos autores (quebras em minors acontecem); `npm audit` só conhece vulnerabilidades **públicas e catalogadas**; não detecta pacotes maliciosos novos.

## Comparação com alternativas

| Ferramenta | Papel |
|---|---|
| `npm audit` | Vulnerabilidades conhecidas (nativo) |
| Dependabot / Renovate | PRs automáticos de atualização e segurança |
| Socket, Snyk, OSV-Scanner | Análises adicionais (comportamento suspeito, bases de dados alternativas) |
| `npm-check-updates` | Atualizar intervalos para as últimas majors |

## Resumo

- SemVer é um contrato: MAJOR quebra, MINOR adiciona, PATCH corrige.
- `^` aceita minor/patch; `~` só patch; `0.x` é especial.
- Atualize em ciclos pequenos; audite no CI; use `overrides` com moderação.

## Checklist de aprendizagem

- [ ] Sei dizer quais versões `^0.4.1`, `~2.3.0` e `>=1 <1.5` aceitam.
- [ ] Interpretei a saída de `npm outdated` (Current/Wanted/Latest).
- [ ] Li um relatório de `npm audit` e priorizei por severidade.
- [ ] Sei quando e como usar `overrides`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Semantic Versioning 2.0.0 — semver.org](https://semver.org/)
- [About semantic versioning — npm Docs](https://docs.npmjs.com/about-semantic-versioning)
- [`npm outdated`](https://docs.npmjs.com/cli/commands/npm-outdated)
- [`npm update`](https://docs.npmjs.com/cli/commands/npm-update)
- [`npm audit`](https://docs.npmjs.com/cli/commands/npm-audit)
- [`overrides` no package.json](https://docs.npmjs.com/cli/configuring-npm/package-json#overrides)
- [node-semver (implementação usada pelo npm)](https://github.com/npm/node-semver)
