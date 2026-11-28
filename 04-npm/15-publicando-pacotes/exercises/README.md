# Exercícios — Publicando pacotes

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `bumpVersion(version, type, preid)` — o núcleo de `npm version` |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `selectPublishedFiles(allFiles, pkg)` — simular as regras de `files` |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Rode `npm pack --dry-run` dentro de [my-lib](../examples/my-lib/), remova o campo `files` do `package.json` e rode de novo. Quais arquivos passaram a ser incluídos? (Desfaça a alteração depois.)

## Nível 4 — Desafio de aplicação real

Monte um workflow de GitHub Actions que, ao criar uma tag `v*`, roda os testes e executa `npm publish --provenance --access public` usando um segredo `NPM_TOKEN` (token granular). **Não** publique de verdade sem uma conta própria e sem revisar o pacote; use `--dry-run` para validar o workflow.
