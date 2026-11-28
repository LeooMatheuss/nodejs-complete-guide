# Módulo 03 — Módulos Principais do Node.js

> Os módulos nativos mais usados no dia a dia: `http`, `https`, `path`, `events` e `util`, e — como conteúdos complementares — `fs`, `os`, `process`, `crypto`, `Buffer`, `stream`, `URL`, `timers`, `child_process` e `worker_threads`. Para cada um: finalidade, principais métodos, exemplos práticos, casos de uso e cuidados de segurança.

[⬅ Módulo anterior](../02-arquitetura-assincrona-event-driven/README.md) · [Início](../README.md) · [Próximo módulo ➡](../04-npm/README.md)

## Aulas principais

| # | Aula | Principais temas | Segurança |
|---|---|---|---|
| 06 | [http](06-modulo-http/README.md) | Servidor, cliente (`http.request` × `fetch`), status, cabeçalhos, timeouts, keep-alive, estáticos | Path traversal, timeouts, cabeçalhos de segurança |
| 07 | [https](07-modulo-https/README.md) | TLS, certificados, CAs, servidor e cliente HTTPS | Nunca desativar a verificação; `ca`/`NODE_EXTRA_CA_CERTS` |
| 08 | [path](08-modulo-path/README.md) | `join`, `resolve`, `relative`, `parse`, POSIX × Win32 | `safeJoin`, nomes de arquivo seguros |
| 09 | [events](09-modulo-events/README.md) | API completa, `errorMonitor`, `EventTarget`, `events.on` com `close` | Vazamentos de listeners |
| 10 | [util](10-modulo-util/README.md) | `promisify`, `inspect`, `types`, `deprecate`, `debuglog`, `styleText` | Mascarar segredos em logs |

## Conteúdos complementares

| Aula | Principais temas | Segurança |
|---|---|---|
| [fs e fs/promises](complementares/fs-e-fs-promises/README.md) | Três estilos de API, listagem recursiva, `FileHandle`, escrita atômica | TOCTOU, validação de caminhos |
| [os e process](complementares/os-e-process/README.md) | Diagnóstico, memória, CPU, sinais, desligamento gracioso | Não expor dados do ambiente |
| [crypto](complementares/crypto/README.md) | Aleatoriedade, hash, HMAC, `scrypt`, AES-256-GCM, Ed25519 | `timingSafeEqual`, IV único, KDF para senhas |
| [Buffer e stream](complementares/buffer-e-stream/README.md) | Encodings, quatro tipos de stream, `pipeline`, backpressure, Transform | Limites de memória |
| [URL e timers](complementares/url-e-timers/README.md) | `URL`/`URLSearchParams`, timers callback/Promise, `unref`, debounce/throttle | SSRF básico |
| [child_process e worker_threads](complementares/child-process-e-worker-threads/README.md) | `spawn`/`execFile`/`fork`, IPC, Worker Threads, pool | Injeção de comandos |

> A numeração 06–10 das aulas principais segue a estrutura inicial do repositório (continuação do Módulo 02). Os complementares ficam em [`complementares/`](complementares/) para preservar essa numeração.

## Pré-requisitos

[Módulo 02](../02-arquitetura-assincrona-event-driven/README.md).
