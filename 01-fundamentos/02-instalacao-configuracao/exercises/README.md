# Exercícios — Instalação e configuração

| Nível | Exercício | Tema |
|---|---|---|
| 1 — Fundamentos | [exercise-01.js](exercise-01.js) | Comparar versões `major.minor.patch` |
| 2/3 — Aplicação e problemas | [exercise-02.js](exercise-02.js) | Parser de `.env` próprio (sem `util.parseEnv`) |

Soluções: [solutions/](solutions/).

## Nível 4 — Desafio de aplicação real

Crie um script `doctor.js` (inspirado em `npx envinfo`/`flutter doctor`) que verifique: versão do Node contra `engines`, presença do `.nvmrc` e coerência entre ambos, existência de `.env` quando existir `.env.example`, e variáveis de `.env.example` ausentes no ambiente. Termine com código de saída `1` se houver problemas.
