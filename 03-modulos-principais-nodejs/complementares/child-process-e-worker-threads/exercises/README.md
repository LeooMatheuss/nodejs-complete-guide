# Exercícios — child_process e worker_threads

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | `runCommand(file, args, { timeoutMs })` seguro com resultado estruturado |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | `runInWorker(fnSource, data)` — executar uma função pura em uma Worker Thread |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Para cada tarefa, escolha `spawn`, `execFile`, `fork` ou `Worker` e justifique: (a) converter um vídeo com ffmpeg mostrando o progresso; (b) obter a saída de `git rev-parse HEAD`; (c) calcular o hash bcrypt de 1.000 senhas em uma API; (d) rodar um script Node legado isolado que pode travar.

## Nível 4 — Desafio de aplicação real

Transforme o `WorkerPool` do exemplo 03 em um pool resiliente: recria workers que caem (`error`/`exit`), aplica timeout por tarefa (`worker.terminate()` + recriação), limita o tamanho da fila (rejeita com `503` quando cheia) e expõe métricas (`busy`, `queued`, `completed`, `failed`).
