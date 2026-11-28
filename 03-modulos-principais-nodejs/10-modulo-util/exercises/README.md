# Exercícios — Módulo util

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `promisifyAll(obj)` para um cliente legado |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `redact(obj, keys)` profundo para logs, com suporte a ciclos |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Liste três funções depreciadas de `util` consultando a [documentação de depreciações](https://nodejs.org/api/deprecations.html) e escreva o substituto moderno de cada uma em [notes.md](../notes.md).

## Nível 4 — Desafio de aplicação real

Crie um logger mínimo `createLogger({ level, redactKeys })` que escreve JSON por linha (formato aceito por agregadores de log), usa `util.format` para mensagens com placeholders, aplica `redact` às propriedades e respeita `LOG_LEVEL`. Compare a ergonomia com a biblioteca `pino`.
