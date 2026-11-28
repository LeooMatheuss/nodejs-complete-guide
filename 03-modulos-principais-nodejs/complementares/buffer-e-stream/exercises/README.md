# Exercícios — Buffer e stream

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | Transform que limita taxa de bytes e conta linhas |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Agregar NDJSON grande com memória constante (`pipeline` + gerador) |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Explique, com suas palavras, por que `'ação'.length` e `Buffer.byteLength('ação')` diferem e qual valor usar em `content-length`.

## Nível 4 — Desafio de aplicação real

Crie um endpoint HTTP `GET /export.csv.gz` que gera 1 milhão de linhas a partir de um gerador assíncrono, converte para CSV, comprime com gzip e envia por streaming — sem nunca ter o arquivo completo na memória. Verifique que o servidor respeita o backpressure quando o cliente baixa lentamente (`curl --limit-rate 100k`).
