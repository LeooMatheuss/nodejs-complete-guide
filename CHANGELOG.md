# Changelog

Todas as mudanças relevantes deste repositório são documentadas aqui.

O formato segue [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) e o projeto usa [Semantic Versioning](https://semver.org/).

## [Não lançado]

### Adicionado

- CI no GitHub Actions: `npm run validate` em Node 22 e 24, Linux e Windows.

### Corrigido

- Exemplo de desligamento gracioso (`os-e-process/03`): no Windows, `process.kill(pid, 'SIGTERM')` encerra o processo sem executar handlers; o exemplo agora usa `process.emit()` nessa plataforma.
- Exercício e solução 02 do módulo HTTP: o teste dependia de um atraso fixo de 20ms e falhava em máquinas lentas; agora espera a condição.

## [0.1.0] - 2026-11-28

### Adicionado

- Estrutura inicial do repositório, arquivos de configuração (`.gitignore`, `.editorconfig`, `.nvmrc`, `package.json`, `LICENSE`).
- Módulo 01 — Fundamentos: 3 aulas completas.
- Módulo 02 — Arquitetura Assíncrona e Event-Driven: 6 aulas (inclui a aula adicional "Event Loop em profundidade").
- Módulo 03 — Módulos principais: 5 aulas principais e 6 complementares.
- Módulo 04 — NPM: 5 aulas.
- Módulo 05 — Express.js (v5): 4 aulas.
- Módulo 06 — 4 projetos práticos com testes de integração.
- Módulo 07 — 5 exercícios integradores com soluções.
- Módulo 08 — Referências verificadas (oficiais, terceiros, livros e materiais complementares).
- Scripts de validação: estrutura, links relativos e externos, sintaxe, exercícios, execução de exemplos e relatório.
- `PROJECT_STATUS.md` e `VALIDATION_REPORT.md`.
