# Exercícios — Primeiros passos

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | Parser de argumentos para uma CLI de conversão |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Configuração tipada a partir de um esquema |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Converta o módulo [`legacy-math.cjs`](../examples/modules/legacy-math.cjs) para ESM (`legacy-math.mjs`) e atualize o exemplo 03 para usá-lo. Quais linhas mudaram? Anote em [notes.md](../notes.md).

## Nível 4 — Desafio de aplicação real

Crie uma CLI `todo` com subcomandos `add <texto>`, `list` e `done <id>`, persistindo em um arquivo JSON no diretório do usuário (`os.homedir()`). Use `parseArgs` com `allowPositionals`, códigos de saída corretos e mensagens de erro em `stderr`.
