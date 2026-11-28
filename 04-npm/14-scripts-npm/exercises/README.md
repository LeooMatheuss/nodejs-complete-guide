# Exercícios — Scripts npm

| Nível | Exercício | Tema |
|---|---|---|
| 1/2 — Fundamentos e aplicação | [exercise-01.js](exercise-01.js) | `planScript(scripts, name, args)` — etapas e comandos que o npm executaria |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `packageEnv(pkg)` — gerar as variáveis `npm_package_*` a partir do `package.json` |

Soluções: [solutions/](solutions/).

## Nível 2 — Prática no terminal (sem arquivo)

No [demo-project](../examples/demo-project/), rode `npm run build` e `node --run build`. Anote em [notes.md](../notes.md) quais etapas cada um executou e por quê.

## Nível 4 — Desafio de aplicação real

Substitua o executor do exemplo 03 por um script `scripts/run.js` reutilizável com as opções `--parallel`, `--sequential`, `--continue-on-error` e um resumo final em tabela (tarefa, duração, código). Use-o no `package.json` de um dos projetos práticos.
