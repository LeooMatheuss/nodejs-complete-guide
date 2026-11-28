# 08 — Módulo `path`

> Manipular caminhos de arquivos de forma **portável** entre Windows, Linux e macOS: juntar, resolver, normalizar, extrair partes e — sobretudo — validar caminhos vindos de usuários.

[⬅ Aula anterior](../07-modulo-https/README.md) · [Módulo 03](../README.md) · [Próxima aula ➡](../09-modulo-events/README.md)

## Objetivos de aprendizagem

- Usar `join`, `resolve`, `normalize`, `relative`, `dirname`, `basename`, `extname`, `parse` e `format`.
- Diferenciar `path.join` de `path.resolve`.
- Entender `path.posix` × `path.win32` e `path.sep`.
- Obter o diretório do módulo atual em ESM (`import.meta.dirname`).
- Prevenir **path traversal** ao combinar caminhos com entrada externa.

## Pré-requisitos

- [Primeiros passos](../../01-fundamentos/03-primeiros-passos/README.md) (ESM e `import.meta`).

## Introdução conceitual

**Finalidade:** o módulo `node:path` é **puramente de manipulação de strings** — não acessa o disco. Ele conhece as regras de cada sistema: separador `/` (POSIX) ou `\` (Windows), letras de unidade (`C:`), caminhos UNC (`\\servidor\pasta`) etc. Concatenar caminhos com `+ '/' +` quebra no Windows e abre brechas de segurança.

## Como funciona

| Função | Entrada → Saída (POSIX) | Observação |
|---|---|---|
| `join('a', 'b', '../c')` | `a/c` | Junta e normaliza; resultado pode ser relativo |
| `resolve('a', 'b')` | `/cwd/a/b` | Sempre **absoluto**; processa da direita para a esquerda até achar um absoluto |
| `resolve('/x', '/y', 'z')` | `/y/z` | Um segmento absoluto "reinicia" |
| `normalize('/a//b/../c/.')` | `/a/c` | Remove `.`, `..` e barras duplicadas |
| `relative('/a/b/c', '/a/d')` | `../../d` | Caminho de um para outro |
| `dirname('/a/b/file.txt')` | `/a/b` | |
| `basename('/a/b/file.txt', '.txt')` | `file` | |
| `extname('arquivo.tar.gz')` | `.gz` | Só a última extensão |
| `parse('/home/u/f.txt')` | `{ root, dir, base, ext, name }` | `format` faz o inverso |
| `isAbsolute('./x')` | `false` | |
| `sep` / `delimiter` | `/` e `:` (POSIX); `\` e `;` (Windows) | `delimiter` separa entradas do `PATH` |

> **Diferença entre versões:** `path.matchesGlob` (correspondência de padrões glob) foi adicionado como experimental nas versões 22.5/20.17; verifique a estabilidade antes de usar.

## Sintaxe e principais características

```js
import path from 'node:path';

const uploads = path.join(import.meta.dirname, 'uploads'); // ESM (Node ≥ 20.11)
const report = path.resolve('reports', '2026', 'jan.csv'); // relativo ao process.cwd()
const { name, ext } = path.parse(report);                  // 'jan', '.csv'
path.win32.join('C:\\dados', 'a.txt');                      // 'C:\\dados\\a.txt' em qualquer SO
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Todas as funções principais com entradas e saídas comentadas. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | `join` × `resolve`, `cwd` × `import.meta.dirname`, POSIX × Win32. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | `safeJoin` contra path traversal, nomes de arquivo seguros para upload e organização de arquivos por data. |

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
export function safeJoin(baseDir, userPath) {
  const base = path.resolve(baseDir);                        // 1
  const target = path.resolve(base, userPath);               // 2
  const rel = path.relative(base, target);                   // 3
  if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) { // 4
    throw new Error('caminho fora do diretório permitido');
  }
  return target;
}
```

1. Normaliza a base para um caminho absoluto canônico.
2. Resolve o caminho do usuário **a partir da base**. Se `userPath` for absoluto (`/etc/passwd`), `resolve` o usa diretamente — e a checagem seguinte o rejeitará.
3. `relative` responde: "como chego da base até o alvo?".
4. Se a resposta começa com `..`, o alvo está **fora** da base. `isAbsolute(rel)` cobre o caso Windows de outra unidade (`D:\`). `rel === ''` impede referenciar a própria base como arquivo.

> `path` não resolve **links simbólicos**. Se a base puder conter symlinks controlados por usuários, valide também com `fs.realpath`.

## Casos de uso reais

- Montar caminhos de templates, uploads e arquivos estáticos relativos ao código.
- Ferramentas de build (copiar `src/**/*.js` para `dist/` preservando a estrutura com `relative`).
- Servidores de arquivos e APIs de download (validação contra traversal).

## Boas práticas

- Use `import.meta.dirname` para caminhos relativos ao **código**; `process.cwd()` para caminhos relativos a **onde o usuário executou** o comando.
- Nunca concatene caminhos com `+`; use `join`/`resolve`.
- Valide toda entrada de usuário com uma função como `safeJoin`.
- Não confie em `extname` para segurança (o usuário controla o nome); valide o conteúdo/tipo real.

## Erros comuns e como evitá-los

| Erro | Consequência | Correção |
|---|---|---|
| Caminho relativo ao `cwd` sem querer | Funciona só se executado da pasta certa | `path.join(import.meta.dirname, ...)` |
| `filePath.startsWith(base)` sem separador | `/srv/app-secrets` passa como se fosse `/srv/app` | Use `relative` ou `base + path.sep` |
| Validar antes de decodificar a URL | `%2f` contorna a checagem | Decodificar, depois validar |
| Esperar que `path` verifique existência | `path` não acessa o disco | `fs.stat`/`fs.access` |

## Vantagens e limitações

**Vantagens:** portável, síncrono, rápido, sem I/O.

**Limitações:** não conhece o sistema de arquivos real (symlinks, maiúsculas/minúsculas em sistemas *case-insensitive*, existência).

## Comparação com alternativas

| Necessidade | Ferramenta |
|---|---|
| Caminhos de arquivo | `node:path` |
| URLs (`file://`, `http://`) | [`URL`](../complementares/url-e-timers/README.md) — e `url.fileURLToPath`/`pathToFileURL` para converter |
| Padrões glob | `fs.glob` (experimental no Node 22) ou pacotes como `fast-glob` |

## Resumo

- `join` junta; `resolve` torna absoluto; `relative` mede a distância; `parse` decompõe.
- `path.posix`/`path.win32` permitem trabalhar com o formato do outro sistema.
- Combine entrada de usuário apenas via validação (`safeJoin`).

## Checklist de aprendizagem

- [ ] Sei explicar a diferença entre `join` e `resolve` com exemplos.
- [ ] Uso `import.meta.dirname` em ESM.
- [ ] Implementei `safeJoin` e sei por que `startsWith` sozinho é falho.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Path — documentação da API](https://nodejs.org/api/path.html)
- [`import.meta.dirname`](https://nodejs.org/api/esm.html#importmetadirname)
- [Node.js file paths — nodejs.org/learn](https://nodejs.org/en/learn/manipulating-files/nodejs-file-paths)
- [OWASP — Path Traversal](https://owasp.org/www-community/attacks/Path_Traversal)
