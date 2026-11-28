# Exercícios — Gerenciando dependências

| Nível | Exercício | Tema |
|---|---|---|
| 1/2 — Fundamentos e aplicação | [exercise-01.js](exercise-01.js) | `expandRange` — converter `^`/`~` em comparadores explícitos |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `maxSatisfying(versions, range)` — escolher a versão que o npm instalaria |

Soluções: [solutions/](solutions/).

## Nível 2 — Prática no terminal (sem arquivo)

Na raiz deste repositório, rode `npm outdated` e `npm audit`. Registre em [notes.md](../notes.md) o resultado e, se houver algo, qual ação você tomaria e por quê.

## Nível 4 — Desafio de aplicação real

Configure o **Dependabot** (`.github/dependabot.yml`) para este repositório: atualizações semanais de npm, agrupando patch/minor em um único PR e deixando majors separadas. Adicione ao CI um passo `npm audit --audit-level=high`.
