# Projeto 04 — API com persistência de dados

> Evolução do [projeto 03](../03-api-com-express/README.md): a mesma API de tarefas, agora com **persistência em arquivo JSON** — carga na inicialização, escrita **atômica** (temporário + `fsync` + `rename`), **fila de gravação** contra condições de corrida, versão de esquema, health check do armazenamento e desligamento que aguarda gravações pendentes. O repositório é **substituível** (`REPOSITORY=file|memory`) sem alterar rotas nem serviço.

[⬅ Projeto anterior](../03-api-com-express/README.md) · [Projetos práticos](../README.md)

## Objetivos

- Demonstrar o valor da separação em camadas: trocar o armazenamento alterando **um** arquivo de composição.
- Aplicar com rigor `fs/promises`: atomicidade, durabilidade, concorrência e tratamento de falhas.
- Discutir honestamente quando um arquivo JSON basta e quando é preciso um banco de dados.

## Requisitos

Todos os requisitos do projeto 03, mais:

| # | Requisito |
|---|---|
| P1 | Os dados sobrevivem a reinícios do processo |
| P2 | Uma queda durante a gravação nunca deixa o arquivo corrompido (escrita atômica) |
| P3 | Gravações concorrentes não perdem atualizações (fila serializada) |
| P4 | Se a gravação falhar, a memória não diverge do disco e a API responde 500 |
| P5 | `GET /health` informa o estado do armazenamento (503 se degradado) |
| P6 | Arquivo com versão de esquema; formato desconhecido/corrompido falha na inicialização com mensagem clara |
| P7 | `SIGTERM`/`SIGINT` aguardam as gravações pendentes antes de sair |

## Arquitetura

O que mudou em relação ao projeto 03:

```text
src/
├── config.js                               + REPOSITORY, DATA_FILE
├── server.js                               + escolhe o repositório; close() no desligamento
├── app.js                                  + /health consulta repository.health()
└── repositories/
    ├── memory-task-repository.js           (igual)
    └── json-file-task-repository.js        NOVO
data/                                       arquivo de dados (ignorado pelo Git)
test/persistence.test.js                    NOVO
```

Rotas, serviço, validação e middlewares são **idênticos** ao projeto 03.

### Como funciona o repositório em arquivo

```text
insert/replace/delete
   │
   ▼
fila (Promise encadeada) ── espera a mutação anterior
   │
   ├─ copia o Map atual (draft) e aplica a mudança
   ├─ grava draft em tasks.json.<pid>.<uuid>.tmp (flag wx) → fsync → rename
   ├─ sucesso: publica draft como estado atual e resolve
   └─ falha:   descarta draft (memória = disco), registra no health e rejeita
```

```json
{
  "version": 1,
  "updatedAt": "2026-11-28T12:00:00.000Z",
  "tasks": [{ "id": "…", "title": "…", "status": "todo", "…": "…" }]
}
```

## Instalação e execução

```bash
cd 06-projetos-praticos/04-api-com-persistencia
npm install            # ou use o node_modules da raiz do repositório
cp .env.example .env   # ajuste API_KEYS
npm start              # dados em ./data/tasks.json
REPOSITORY=memory npm start   # sem persistência
```

Para inspecionar os dados: `cat data/tasks.json`.

## Testes

```bash
npm test
```

Inclui todos os testes do projeto 03 (rodando sobre o repositório em memória) e os testes de persistência: criação do arquivo, sobrevivência a reaberturas, 100 inserções concorrentes, arquivo corrompido/versão desconhecida, falha de gravação (diretório somente leitura) e a API completa "reiniciando" sobre o mesmo arquivo.

## Decisões técnicas

| Decisão | Motivo | Quando seria inadequada |
|---|---|---|
| JSON em arquivo | Zero dependências, fácil de inspecionar, suficiente para baixo volume | Muitos registros (reescreve o arquivo inteiro a cada mudança), escrita frequente |
| Tudo em memória | Leituras rápidas e simples | Dados maiores que a RAM disponível |
| Fila de gravação em processo | Serializa mutações sem *locks* (uma thread JS) | **Várias instâncias/processos** gravando o mesmo arquivo — use um banco |
| Atomicidade com `rename` + `fsync` | Leitores veem a versão antiga ou a nova, nunca metade | Sistemas de arquivos de rede podem não garantir atomicidade |
| Versão de esquema no arquivo | Permite migrar o formato no futuro | — |

### Próximo passo natural: banco de dados

| Opção | Observação |
|---|---|
| **SQLite** via `node:sqlite` | Embutido no Node (experimental no Node 22; consulte a documentação da sua versão). Transações, índices e SQL sem servidor separado |
| SQLite via `better-sqlite3` | Pacote maduro e muito usado |
| **PostgreSQL** via `pg` | Banco relacional completo, concorrência entre instâncias |
| ORMs/query builders (Prisma, Drizzle, Knex) | Produtividade e migrações; mais uma camada para aprender |

Graças à camada de repositório, qualquer uma dessas opções exige apenas uma nova classe com os métodos `list`, `findById`, `insert`, `replace` e `delete`.

## Limitações conhecidas

- Uma única instância por arquivo de dados.
- Reescrita completa do arquivo a cada mutação (O(n)).
- Sem migrações automáticas entre versões de esquema (apenas detecção).

## Conceitos aplicados

[fs e fs/promises](../../03-modulos-principais-nodejs/complementares/fs-e-fs-promises/README.md) · [Promises (fila)](../../02-arquitetura-assincrona-event-driven/02-promises/README.md) · [os e process (sinais)](../../03-modulos-principais-nodejs/complementares/os-e-process/README.md) · [Middlewares](../../05-expressjs/18-middlewares/README.md) · [Projeto 03](../03-api-com-express/README.md)
