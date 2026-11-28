# Módulo 01 — Fundamentos

> O que é o Node.js, como ele executa JavaScript fora do navegador, como instalá-lo e configurá-lo de forma reproduzível, e os primeiros passos: scripts, argumentos, variáveis de ambiente e sistemas de módulos.

[⬅ Início](../README.md) · [Próximo módulo ➡](../02-arquitetura-assincrona-event-driven/README.md)

## Aulas

| # | Aula | Principais temas |
|---|---|---|
| 01 | [Introdução ao Node.js](01-introducao-nodejs/README.md) | O que é, história, V8, libuv, runtime, Node × navegador, Event Loop (visão geral), single thread |
| 02 | [Instalação e configuração](02-instalacao-configuracao/README.md) | LTS × Current, gerenciadores de versão, `.nvmrc`, `engines`, flags, `NODE_OPTIONS`, `.env` nativo |
| 03 | [Primeiros passos](03-primeiros-passos/README.md) | Execução de scripts, `parseArgs`, variáveis de ambiente, códigos de saída, CommonJS × ES Modules |

## Mapa de conteúdos

| Tópico solicitado | Onde está |
|---|---|
| O que é Node.js / história e evolução | [Aula 01](01-introducao-nodejs/README.md#introdução-conceitual) |
| V8 Engine / runtime JavaScript | [Aula 01](01-introducao-nodejs/README.md#como-funciona) |
| Node.js × JavaScript no navegador | [Aula 01](01-introducao-nodejs/README.md#sintaxe-e-principais-características) |
| Event Loop / single thread e operações assíncronas | [Aula 01](01-introducao-nodejs/README.md#como-funciona) (aprofundado na [Aula 02.06](../02-arquitetura-assincrona-event-driven/06-event-loop-concorrencia/README.md)) |
| Instalação, configuração e gerenciamento de versões | [Aula 02](02-instalacao-configuracao/README.md) |
| Execução de scripts e variáveis de ambiente | [Aula 03](03-primeiros-passos/README.md) e [Aula 02](02-instalacao-configuracao/README.md) |
| CommonJS e ES Modules | [Aula 03](03-primeiros-passos/README.md#como-funciona) |

## Objetivos do módulo

Ao final, você deve conseguir explicar o modelo de execução do Node, instalar e fixar versões por projeto, criar CLIs simples e escolher conscientemente entre CommonJS e ES Modules.

## Pré-requisitos

JavaScript básico e familiaridade com o terminal.

## Destaque deste módulo

A [aula 01](01-introducao-nodejs/README.md#explicação-linha-por-linha) documenta uma diferença real e pouco conhecida: em **ES Modules**, as microtasks de Promise criadas no nível superior rodam **antes** da fila de `process.nextTick`; em **CommonJS**, a ordem é inversa. Ambos os casos têm exemplos executáveis.
