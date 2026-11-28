# Exercícios — Inicializando projetos

| Nível | Exercício | Tema |
|---|---|---|
| 1/2 — Fundamentos e aplicação | [exercise-01.js](exercise-01.js) | `createPackageJson(options)` com padrões seguros |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Resolver `exports` com subpaths curinga (`./features/*`) |

Soluções: [solutions/](solutions/).

## Nível 2 — Prática no terminal (sem arquivo)

Em uma pasta vazia, rode `npm init -y`, depois `npm pkg set type=module private=true engines.node=">=22"` e `npm pkg get`. Compare o resultado com o [exemplo de aplicação](../README.md#sintaxe-e-principais-características).

## Nível 4 — Desafio de aplicação real

Crie um inicializador `create-minha-api` (pacote cujo `bin` gera a estrutura de uma API com `package.json`, `src/server.js`, `.gitignore` e `.env.example`). Teste localmente com `npm link` e `npm init minha-api`.
