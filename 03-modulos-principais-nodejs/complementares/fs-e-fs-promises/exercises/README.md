# Exercícios — fs e fs/promises

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `readJsonOrDefault` e `ensureDir` |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `findLargestFiles(dir, n)` recursivo |

Soluções: [solutions/](solutions/).

## Nível 4 — Desafio de aplicação real

Crie um script de *rotação de logs*: quando `app.log` passar de 1 MiB, renomeie para `app.log.1` (deslocando `.1`→`.2` até `.5`, apagando o mais antigo) e crie um novo `app.log` vazio. Garanta que nenhuma linha se perca se o processo estiver escrevendo ao mesmo tempo (dica: pesquise o comportamento de `rename` com arquivos abertos no seu SO).
