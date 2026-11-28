# Complementar — `Buffer` e `stream`

> Dados binários (`Buffer`) e processamento incremental (`stream`): os quatro tipos de stream, `pipeline`, *backpressure*, Transform streams, async iteration e o padrão de processar arquivos de qualquer tamanho com memória constante.

[⬅ crypto](../crypto/README.md) · [Módulo 03](../../README.md) · [Próximo complementar ➡](../url-e-timers/README.md)

## Objetivos de aprendizagem

- Criar, converter e fatiar `Buffer`s; entender encodings (`utf8`, `hex`, `base64`, `base64url`).
- Diferenciar streams **Readable**, **Writable**, **Duplex** e **Transform**.
- Encadear streams com `stream/promises.pipeline` (com tratamento de erros e limpeza).
- Entender e respeitar **backpressure** (`write()` retornando `false` e o evento `drain`).
- Implementar Transform streams próprias e consumir streams com `for await`.

## Pré-requisitos

- [EventEmitter](../../../02-arquitetura-assincrona-event-driven/04-event-emitter/README.md) e [async/await](../../../02-arquitetura-assincrona-event-driven/03-async-await/README.md).

## Introdução conceitual

**Buffer** é uma sequência de bytes de tamanho fixo (subclasse de `Uint8Array`). Strings JavaScript são UTF-16; arquivos, sockets e hashes trabalham com **bytes** — o `Buffer` é a ponte.

**Stream** é uma abstração para dados que chegam (ou saem) **aos pedaços** ao longo do tempo. Em vez de carregar um arquivo de 10 GB na memória, você processa *chunks* de 64 KiB um de cada vez. `http.IncomingMessage`, `fs.createReadStream`, `process.stdin`, `zlib.createGzip` e `crypto.createHash` são streams.

| Tipo | Papel | Exemplos |
|---|---|---|
| Readable | Fonte de dados | `fs.createReadStream`, `req` (servidor), `process.stdin` |
| Writable | Destino | `fs.createWriteStream`, `res` (servidor), `process.stdout` |
| Duplex | Lê e escreve (canais independentes) | `net.Socket` |
| Transform | Duplex que transforma o que passa | `zlib.createGzip`, `crypto.createHash` |

## Como funciona

### Backpressure

Se a fonte produz mais rápido do que o destino consome, os dados se acumulam na memória. Cada stream tem um `highWaterMark` (buffer interno, 64 KiB por padrão para bytes desde o Node 22; 16 objetos em *object mode*). Quando o buffer de um Writable enche, `write()` retorna **`false`**: o produtor deve **parar** até o evento **`drain`**. `pipeline` e `pipe` fazem isso automaticamente.

```text
Readable ──chunk──▶ Transform ──chunk──▶ Writable
   ▲                                        │
   └──────── "espere" (backpressure) ◀──────┘
```

### Por que `pipeline` e não `pipe`?

`a.pipe(b)` **não** propaga erros nem destrói os outros streams quando um falha — resultando em vazamento de descritores de arquivo. `pipeline(a, b, c)` (de `node:stream/promises`) propaga o primeiro erro, destrói todos os streams e devolve uma Promise.

## Sintaxe e principais características

```js
import { pipeline } from 'node:stream/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';

await pipeline(createReadStream('access.log'), createGzip(), createWriteStream('access.log.gz'));

// Transform como função geradora assíncrona (suportado por pipeline):
await pipeline(
  createReadStream('in.txt'),
  async function* (source) { for await (const chunk of source) yield chunk.toString().toUpperCase(); },
  createWriteStream('out.txt'),
);
```

| Buffer | Uso |
|---|---|
| `Buffer.from('olá', 'utf8')` / `Buffer.alloc(n)` | Criar (alloc zera a memória) |
| `buf.toString('hex' \| 'base64' \| 'base64url' \| 'utf8')` | Converter |
| `buf.subarray(a, b)` | Fatiar **sem copiar** (compartilha memória) |
| `Buffer.concat([a, b])` | Juntar |
| `Buffer.byteLength(str)` | Tamanho em bytes de uma string |
| `buf.readUInt32BE(offset)` / `writeUInt16LE` | Ler/gravar inteiros binários |

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Buffer: encodings, bytes × caracteres, `subarray` compartilhando memória, leitura binária. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | `pipeline` com gzip + hash; Transform que converte CSV → NDJSON linha a linha. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Backpressure visível: ~50 MB enviados a um destino lento, ignorando × respeitando `drain` (bytes retidos no buffer). |

## Explicação linha por linha

Trecho de `02-exemplo-intermediario.js` (Transform linha a linha):

```js
class LineSplitter extends Transform {
  #rest = '';
  _transform(chunk, encoding, callback) {
    const lines = (this.#rest + chunk.toString('utf8')).split('\n'); // 1
    this.#rest = lines.pop();                                        // 2
    for (const line of lines) this.push(line);                       // 3
    callback();                                                      // 4
  }
  _flush(callback) {
    if (this.#rest) this.push(this.#rest);                           // 5
    callback();
  }
}
```

1. Um *chunk* pode terminar **no meio de uma linha**: juntamos com o resto do chunk anterior.
2. O último pedaço pode estar incompleto — guardamos para o próximo chunk.
3. `push` envia cada linha completa adiante (o stream está em *readableObjectMode*).
4. `callback()` sinaliza que estamos prontos para o próximo chunk (é aqui que o backpressure atua).
5. `_flush` roda no fim: emite a última linha se o arquivo não terminar com `\n`.

> Observação: `chunk.toString()` pode cortar um caractere UTF-8 multibyte ao meio entre chunks. Para texto arbitrário, use `setEncoding('utf8')` na fonte ou `string_decoder`. O exemplo usa `setEncoding` na leitura.

## Casos de uso reais

- Upload/download de arquivos grandes sem estourar a memória.
- Processar logs e CSVs de gigabytes (ETL).
- Comprimir respostas HTTP on-the-fly; proxies.
- Calcular hash de arquivos grandes.

## Boas práticas

- Use `stream/promises.pipeline` — nunca `.pipe()` sem tratamento de erro.
- Respeite backpressure ao escrever manualmente (`if (!ws.write(x)) await once(ws, 'drain')`).
- Prefira `for await` para consumir Readables e geradores assíncronos para Transforms simples.
- Use `Buffer.alloc` (zerado) e não `Buffer.allocUnsafe` para dados que podem vazar.
- Lembre que `subarray` **compartilha** memória: alterar a fatia altera o original.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| `readFile` em arquivo gigante | `ERR_STRING_TOO_LONG` / falta de memória | Streams |
| `.pipe()` sem `error` | Descritores vazados, processo derrubado | `pipeline` |
| Ignorar `write() === false` | Memória cresce sem limite | Esperar `drain` |
| Concatenar chunks como string | Caracteres UTF-8 corrompidos na fronteira | `setEncoding('utf8')` ou `Buffer.concat` no fim |
| `new Buffer()` | Depreciado e inseguro | `Buffer.from`/`Buffer.alloc` |

## Vantagens e limitações

**Vantagens:** memória constante, composição, backpressure automático com `pipeline`, ampla integração (fs, http, zlib, crypto).

**Limitações:** API extensa com legado (modos *flowing/paused*, eventos); depuração mais difícil; para dados pequenos, `readFile` é mais simples.

## Comparação com alternativas

| Abordagem | Quando |
|---|---|
| `readFile`/`writeFile` | Arquivos pequenos (KB–poucos MB) |
| Node streams | Arquivos grandes, rede, compressão |
| Web Streams (`ReadableStream`, `node:stream/web`) | Interoperar com `fetch`/navegador (`Readable.fromWeb`/`toWeb`) |
| Async generators | Transformações simples, legíveis |

## Resumo

- `Buffer` = bytes; atenção a bytes × caracteres e encodings.
- Quatro tipos de stream; `pipeline` é o jeito certo de conectá-los.
- Backpressure evita que a memória exploda; respeite `drain`.

## Checklist de aprendizagem

- [ ] Sei converter entre utf8, hex e base64url.
- [ ] Comprimi um arquivo com `pipeline` + gzip.
- [ ] Escrevi um Transform que processa linhas.
- [ ] Observei o efeito de ignorar o backpressure.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Buffer — documentação da API](https://nodejs.org/api/buffer.html)
- [Stream — documentação da API](https://nodejs.org/api/stream.html)
- [Backpressuring in Streams — nodejs.org/learn](https://nodejs.org/en/learn/modules/backpressuring-in-streams)
- [`stream.pipeline`](https://nodejs.org/api/stream.html#streampipelinesource-transforms-destination-options)
- [Web Streams API](https://nodejs.org/api/webstreams.html)
