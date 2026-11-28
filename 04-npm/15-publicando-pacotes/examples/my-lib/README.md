# @guia-nodejs/money-format

Biblioteca **didática** usada na aula [15 — Publicando pacotes](../../README.md). Não está publicada no npm.

```js
import { formatBRL, parseBRL } from '@guia-nodejs/money-format';
formatBRL(1234.5); // "R$ 1.234,50"
parseBRL('R$ 1.234,50'); // 1234.5
```
