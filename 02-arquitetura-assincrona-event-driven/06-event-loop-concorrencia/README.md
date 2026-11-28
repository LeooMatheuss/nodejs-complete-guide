# 06 — Event Loop em profundidade, microtasks × macrotasks e concorrência

> As fases do Event Loop da libuv, as filas de `process.nextTick` e de microtasks, a diferença entre **concorrência** e **paralelismo** e as técnicas para controlar operações assíncronas sem bloquear o processo.

[⬅ Aula anterior](../05-modulo-http/README.md) · [Módulo 02](../README.md) · [Próximo módulo ➡](../../03-modulos-principais-nodejs/README.md)

## Objetivos de aprendizagem

- Descrever as seis fases do Event Loop e o que roda em cada uma.
- Diferenciar **macrotasks** (callbacks das fases) de **microtasks** (Promises, `queueMicrotask`) e da fila de `nextTick`.
- Prever a ordem de execução de código misto.
- Diferenciar **concorrência** (intercalar tarefas) de **paralelismo** (executar ao mesmo tempo).
- Evitar *starvation* do loop e dividir trabalho pesado em partes (*chunking*).

## Pré-requisitos

- Todas as aulas anteriores deste módulo.

## Introdução conceitual

O Event Loop é implementado pela **libuv**. A cada volta (*tick*), ele percorre fases fixas; cada fase tem uma fila FIFO de callbacks (as **macrotasks**). Entre **cada callback** de qualquer fase, o Node esvazia duas filas de prioridade: a de `process.nextTick` e a de **microtasks** (Promises).

```text
   ┌───────────────────────────┐
┌─▶│          timers           │  setTimeout / setInterval vencidos
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │     pending callbacks     │  alguns erros de I/O adiados (ex.: ECONNREFUSED)
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │       idle, prepare       │  uso interno
│  └─────────────┬─────────────┘      ┌───────────────┐
│  ┌─────────────┴─────────────┐      │   incoming:   │
│  │           poll            │◀─────┤  connections, │  espera e executa callbacks de I/O
│  └─────────────┬─────────────┘      │   data, etc.  │
│  ┌─────────────┴─────────────┐      └───────────────┘
│  │           check           │  setImmediate
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
└──┤      close callbacks      │  socket.on('close'), etc.
   └───────────────────────────┘

 Entre cada callback: esvazia nextTick → esvazia microtasks (Promises)
```

> Diagrama adaptado de [The Node.js Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick) (documentação oficial).

## Como funciona

### Prioridades

1. **Código síncrono** da pilha atual.
2. **Fila `nextTick`** (exclusiva do Node).
3. **Fila de microtasks** (`Promise.then`, `await`, `queueMicrotask`).
4. Próxima **macrotask** da fase atual do loop.

> **Nuance verificada (Node 22):** no carregamento de um **ES Module**, o código de nível superior roda dentro de um job de Promise; por isso as microtasks criadas ali executam **antes** da fila `nextTick`. Em CommonJS, `nextTick` vem antes. Veja a [aula 01 do Módulo 01](../../01-fundamentos/01-introducao-nodejs/README.md#explicação-linha-por-linha).

### A fase poll

Se não houver timers vencidos nem `setImmediate` pendente, o loop **bloqueia na fase poll** esperando I/O (é assim que um servidor ocioso usa ~0% de CPU). Se não houver **nada** pendente (nenhum timer, socket ou operação), o processo **termina**.

### Concorrência × paralelismo

| | Concorrência | Paralelismo |
|---|---|---|
| Definição | Várias tarefas **em andamento**, intercaladas | Várias tarefas **executando no mesmo instante** |
| No Node | Event Loop (seu código JS) | Thread pool da libuv, Worker Threads, processos filhos, cluster |
| Ganho | Esperas de I/O sobrepostas | Uso de vários núcleos de CPU |

### Starvation (inanição)

Como as filas de `nextTick` e microtasks são esvaziadas **por completo** antes de continuar, um código que **agenda recursivamente** novas microtasks impede o loop de avançar — timers e I/O nunca rodam. `setImmediate` não tem esse problema: callbacks agendados durante a fase check rodam na **próxima** volta.

## Sintaxe e principais características

```js
process.nextTick(fn, ...args); // fila nextTick (use com moderação)
queueMicrotask(fn);            // fila de microtasks (padrão da web)
setImmediate(fn);              // fase check (macrotask)
setTimeout(fn, ms);            // fase timers (macrotask)

// Ceder a vez ao loop dentro de código assíncrono:
import { setImmediate as yieldToLoop } from 'node:timers/promises';
await yieldToLoop();
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Ordem determinística de todas as filas a partir de um callback de I/O, inclusive agendamentos aninhados. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Starvation com microtasks recursivas × `setImmediate`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Processar 1 milhão de registros sem bloquear: *chunking* com `setImmediate` vs. bloco único, medindo a latência do loop. |

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
async function processInChunks(items, chunkSize, fn) {
  for (let i = 0; i < items.length; i += chunkSize) {
    const end = Math.min(i + chunkSize, items.length);
    for (let j = i; j < end; j++) fn(items[j]);   // 1
    await yieldToLoop();                          // 2
  }
}
```

1. Processa um **lote** de itens de forma síncrona — rápido, sem custo de agendamento por item.
2. `await setImmediate()` (versão Promise) devolve o controle ao Event Loop: timers, I/O e outras requisições rodam entre os lotes. O tamanho do lote é um equilíbrio entre **vazão** (lotes maiores) e **latência** (lotes menores).

> Usar `await Promise.resolve()` no lugar de `setImmediate` **não** cederia a vez ao loop: a continuação seria uma microtask, executada antes de qualquer I/O.

## Casos de uso reais

- Processar arquivos CSV/JSON grandes em um servidor sem degradar as demais requisições.
- Diagnosticar latência: medir *event loop lag* (`perf_hooks.monitorEventLoopDelay`) como métrica de saúde.
- Escolher entre chunking (trabalho moderado) e Worker Threads (trabalho pesado).

## Boas práticas

- Prefira `setImmediate` a `process.nextTick` para adiar trabalho — menor risco de starvation.
- Use `nextTick` apenas para garantir assincronia de APIs (evitar Zalgo) ou emitir eventos após o construtor.
- Monitore o atraso do Event Loop em produção.
- Para CPU-bound pesado: [Worker Threads](../../03-modulos-principais-nodejs/complementares/child-process-e-worker-threads/README.md).
- Não escreva lógica que dependa da ordem relativa entre `setTimeout(0)` e `setImmediate` no módulo principal.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Recursão com `nextTick`/microtasks | Loop "congelado", I/O nunca processado | `setImmediate` |
| `await Promise.resolve()` para "liberar" o loop | Não libera: é microtask | `await setImmediate()` de `timers/promises` |
| Achar que `async` torna CPU-bound não bloqueante | Continua na mesma thread | Chunking ou Worker Threads |
| Aumentar `UV_THREADPOOL_SIZE` para acelerar código JS | O pool só atende operações nativas (fs, crypto, zlib, dns.lookup) | Worker Threads para JS |

## Vantagens e limitações

**Vantagens do modelo:** sem *locks* nem condições de corrida em memória compartilhada no seu código JS; previsível; eficiente para I/O.

**Limitações:** um único núcleo para o seu JavaScript; qualquer trecho síncrono longo afeta todos; depuração da ordem de execução exige modelo mental preciso.

## Comparação com alternativas

| Técnica | Quando usar | Custo |
|---|---|---|
| Chunking com `setImmediate` | Trabalho moderado, quer simplicidade | Leva mais tempo total; mesma thread |
| Worker Threads | CPU-bound pesado (compressão própria, parsing enorme, ML) | Cópia/transferência de dados entre threads |
| Processos filhos / cluster | Isolamento, usar todos os núcleos para servir HTTP | Memória por processo |
| Serviço externo / fila | Trabalho muito pesado ou demorado | Infraestrutura adicional |

## Resumo

- Fases: timers → pending → poll → check → close; microtasks entre cada callback.
- Prioridade: síncrono → nextTick → microtasks → macrotasks (com a nuance de ESM).
- Concorrência ≠ paralelismo; o Node é concorrente por padrão e paralelo quando você pede.
- Ceda a vez ao loop com `setImmediate`, não com microtasks.

## Checklist de aprendizagem

- [ ] Desenho as fases do Event Loop de memória.
- [ ] Prevejo a saída do exemplo 01.
- [ ] Sei explicar starvation e como evitá-la.
- [ ] Dividi um processamento pesado em lotes e medi a latência do loop.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [The Node.js Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Understanding `process.nextTick()`](https://nodejs.org/en/learn/asynchronous-work/understanding-processnexttick)
- [Understanding `setImmediate()`](https://nodejs.org/en/learn/asynchronous-work/understanding-setimmediate)
- [Don't Block the Event Loop (or the Worker Pool)](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)
- [`perf_hooks.monitorEventLoopDelay`](https://nodejs.org/api/perf_hooks.html#perf_hooksmonitoreventloopdelayoptions)
- [libuv — Design overview](https://docs.libuv.org/en/v1.x/design.html)
