# Status do projeto

> Registro honesto do que foi **construído e validado** no repositório. Isso **não** indica o que já foi **estudado** — o progresso de estudo fica na [tabela do README](README.md#progresso-dos-estudos), que começa em "Não iniciado".

Última atualização: 2026-11-28 · Node.js validado: 22 LTS (v22.23.5) · Express 5.x

## Etapas

| Etapa | Situação | Observações |
|---|---|---|
| 1 — Estrutura | ✔ Concluída | Diretórios, configuração, README principal |
| 2 — Documentação | ✔ Concluída | README por módulo e por aula (15 seções obrigatórias, verificadas por script) |
| 3 — Conteúdo técnico | ✔ Concluída | 29 aulas |
| 4 — Exemplos | ✔ Concluída | Todos executáveis; 1 depende de internet (marcado `@requires-network`) |
| 5 — Exercícios | ✔ Concluída | 2 exercícios com solução por aula + 5 integradores; níveis 4 como desafios abertos |
| 6 — Projetos práticos | ✔ Concluída | 4 projetos com testes de integração |
| 7 — Validação | ✔ Concluída | Ver [VALIDATION_REPORT.md](VALIDATION_REPORT.md) |
| 8 — Publicação | ✔ Concluída | Repositório público no GitHub (branch `main`) |

## Conteúdo por módulo

| Módulo | Aulas | Situação do conteúdo |
|---|---|---|
| 01 — Fundamentos | 3 | Documentado, exemplos e exercícios validados |
| 02 — Assíncrono e event-driven | 6 (+1 em relação à estrutura inicial: Event Loop em profundidade) | Documentado, exemplos e exercícios validados |
| 03 — Módulos principais | 5 + 6 complementares | Documentado, exemplos e exercícios validados |
| 04 — NPM | 5 | Documentado; exemplos usam `npm pack` local e dados fictícios identificados |
| 05 — Express.js | 4 | Documentado, exemplos e exercícios validados com Express 5 |
| 06 — Projetos práticos | 4 | Implementados e testados (35 testes) |
| 07 — Exercícios integradores | 5 | Enunciados, testes e soluções validados |
| 08 — Referências | 4 arquivos | Todos os links externos verificados automaticamente |

## Pendências e limitações conhecidas

### Conteúdo ainda não coberto (sugestões de expansão)

- Testes automatizados como **aula própria** (`node:test`, mocks, cobertura) — hoje usados nos exercícios e projetos, mas não ensinados em uma aula dedicada.
- Depuração e *profiling* (`--inspect`, Chrome DevTools, `--cpu-prof`, heap snapshots).
- Banco de dados real (SQLite com `node:sqlite`/`better-sqlite3`, PostgreSQL) — apenas discutido no projeto 04.
- WebSockets / Server-Sent Events (SSE aparece só como desafio de nível 4).
- `node:http2`, `node:cluster`, modelo de permissões (`--permission`) e `node:test` em profundidade.
- Observabilidade (logs estruturados com bibliotecas, métricas, tracing).
- TypeScript (excluído de propósito nesta fase, conforme o objetivo do repositório).

### Por desenho

- Exercícios de **nível 4** são desafios abertos e **não têm solução oficial**.
- Middlewares de segurança (CORS, rate limit, cabeçalhos) e o *template engine* são **implementações didáticas**; cada aula indica as bibliotecas recomendadas para produção.
- `assets/images/` está vazio: os diagramas foram feitos em texto (ASCII) dentro dos READMEs para facilitar a manutenção.

### Validação

- Validado automaticamente pela CI (GitHub Actions, `.github/workflows/ci.yml`) em **Linux e Windows**, com **Node 22 e 24**, sem acesso à rede: links externos e o exemplo que usa HTTPS real são verificados só localmente (`npm run report -- --network`). **macOS não é testado.** No Windows, o teste de falha de gravação do projeto 04 é ignorado, porque depende de permissões POSIX.
- Alguns exemplos imprimem medições de tempo/memória que variam entre execuções e máquinas; nenhuma verificação automática depende desses valores, exceto limites folgados em exercícios.
- O conteúdo foi revisado tecnicamente durante a construção, mas ainda **não passou por revisão humana independente**.

## Problemas encontrados e resolvidos durante a construção

| Problema | Resolução |
|---|---|
| A ordem `process.nextTick` × `Promise.then` difere entre ESM e CommonJS (no nível superior) | Documentado na aula 01.01 com exemplo `.cjs` comparativo; exercícios ajustados |
| `setTimeout(0)` × `setImmediate` não é determinístico no módulo principal | Cenários de Event Loop reescritos a partir de um callback de I/O |
| `AbortSignal.timeout()` usa timer *unref* → "unsettled top-level await" | Explicado na aula de EventEmitter; exemplo usa timer comum |
| Medir concorrência com cliente e servidor no mesmo processo dava resultado enganoso | Servidor movido para processo filho (`fork`) |
| `new URL` já normaliza `%2e%2e`, mascarando o teste de *path traversal* | Exemplo e testes passaram a usar `%2f`, que não é normalizado |
| Demonstração de backpressure reutilizava o mesmo Buffer | Passou a medir `writableLength` com buffers novos |
| `child.kill()` com `shell: true` deixava o processo neto órfão | Executor paralelo passou a rodar o programa sem shell |
| Dois links externos quebrados (páginas movidas) | Atualizados para as URLs atuais |
| `*/` dentro de um comentário de bloco encerrava o comentário | Corrigido; detectado por `npm run validate:syntax` |

## Próximas ações recomendadas

1. Estudar os módulos na ordem e atualizar a tabela de progresso do README.
2. Preencher os `notes.md` de cada aula com observações pessoais.
3. Resolver os desafios de nível 4 e registrar as soluções em um branch próprio.
4. Criar as aulas de expansão listadas acima, começando por testes e depuração.
