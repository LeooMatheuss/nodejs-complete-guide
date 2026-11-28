# Exercícios — Instalando dependências

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `nodeModulesPaths(fromDir)` — caminhos de busca do resolvedor |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `whyInstalled(lock, name)` — quem depende de um pacote (como `npm explain`) |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Classifique como `dependencies` ou `devDependencies`: `express`, `jest`, `dotenv` (carregado em produção), `nodemon`, `pg`, `prettier`, `typescript` (compilado no build), `zod`. Justifique os casos ambíguos.

## Nível 4 — Desafio de aplicação real

Escreva um Dockerfile *multi-stage* para o [projeto 03](../../../06-projetos-praticos/03-api-com-express/README.md): estágio de build com `npm ci`, estágio final com `npm ci --omit=dev --ignore-scripts`, usuário não-root e `NODE_ENV=production`. Compare o tamanho da imagem com e sem `--omit=dev`.
