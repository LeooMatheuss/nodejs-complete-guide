# Anotações — Introdução ao Node.js

> Espaço para anotações pessoais de estudo. Os itens abaixo são um ponto de partida; edite livremente.

## Ideias-chave para fixar

- Runtime = motor (V8) + APIs de sistema + event loop (libuv).
- "Não bloqueante" é sobre **não esperar parado** pelo I/O.
- Thread pool da libuv: 4 threads padrão → `UV_THREADPOOL_SIZE`.

## Perguntas para pesquisar depois

- Como o V8 decide otimizar (TurboFan) ou desotimizar uma função?
- Quais operações de `crypto` usam o thread pool?

## Minhas observações

<!-- Escreva aqui o que você aprendeu, dúvidas e links úteis. -->
