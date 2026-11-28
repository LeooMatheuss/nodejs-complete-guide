# Exercícios — Módulo path

| Nível | Exercício | Tema |
|---|---|---|
| 1/2 — Fundamentos e aplicação | [exercise-01.js](exercise-01.js) | Trocar extensão e mapear `src/` → `dist/` |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `isInside(base, alvo)` robusto, POSIX e Windows |

Soluções: [solutions/](solutions/).

## Nível 4 — Desafio de aplicação real

Crie um script que percorre `src/` recursivamente (`fs.readdir` com `recursive: true`), e para cada `.md` gera o caminho de saída em `dist/` trocando a extensão por `.html`, preservando subpastas e convertendo nomes para *kebab-case*. Imprima um mapa `origem → destino` sem acessar arquivos fora de `src/`.
