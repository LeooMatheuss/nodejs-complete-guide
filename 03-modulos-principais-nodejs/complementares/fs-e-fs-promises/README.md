# Complementar — `fs` e `fs/promises`

> Sistema de arquivos: ler, escrever, listar, observar e remover arquivos e diretórios com as três APIs do Node (callback, síncrona e Promise), escritas atômicas e cuidados de segurança.

[⬅ Módulo util](../../10-modulo-util/README.md) · [Módulo 03](../../README.md) · [Próximo complementar ➡](../os-e-process/README.md)

## Objetivos de aprendizagem

- Escolher entre `fs` (callback), `fs` síncrono (`*Sync`) e `fs/promises`.
- Ler e escrever arquivos de texto e JSON; anexar conteúdo; criar e remover diretórios.
- Listar diretórios recursivamente e obter metadados (`stat`).
- Fazer **escrita atômica** (arquivo temporário + `rename`).
- Lidar com erros por `error.code` (`ENOENT`, `EEXIST`, `EACCES`, `EISDIR`).

## Pré-requisitos

- [async/await](../../../02-arquitetura-assincrona-event-driven/03-async-await/README.md) e [módulo `path`](../../08-modulo-path/README.md).

## Introdução conceitual

**Finalidade:** `node:fs` expõe o sistema de arquivos do SO. A maioria das operações é executada no **thread pool da libuv**, porque os SOs não oferecem I/O de arquivo verdadeiramente assíncrono de forma portável.

| Estilo | Import | Quando usar |
|---|---|---|
| Promises | `import { readFile } from 'node:fs/promises'` | **Padrão** para código de aplicação |
| Callback | `import { readFile } from 'node:fs'` | Código legado; desempenho extremo |
| Síncrono | `import { readFileSync } from 'node:fs'` | Scripts, CLIs, carga de configuração **na inicialização** |
| Streams | `createReadStream`/`createWriteStream` | Arquivos grandes (ver [Buffer e Stream](../buffer-e-stream/README.md)) |

## Como funciona

### Principais métodos (`fs/promises`)

| Método | Descrição |
|---|---|
| `readFile(path, 'utf8')` / `writeFile(path, data)` | Ler/gravar o arquivo inteiro |
| `appendFile(path, data)` | Anexar |
| `mkdir(path, { recursive: true })` | Criar diretório (sem erro se existir) |
| `readdir(path, { withFileTypes: true, recursive: true })` | Listar (recursivo a partir do v20.1/18.17) |
| `stat(path)` / `lstat(path)` | Metadados (`lstat` não segue symlinks) |
| `rename(from, to)` | Mover/renomear (atômico no mesmo sistema de arquivos) |
| `rm(path, { recursive: true, force: true })` | Remover arquivo/diretório |
| `copyFile(src, dest, constants.COPYFILE_EXCL)` | Copiar (sem sobrescrever com `EXCL`) |
| `open(path, flags)` → `FileHandle` | Controle fino (ler em partes, `sync`, fechar) |
| `mkdtemp(prefix)` | Diretório temporário único |
| `watch(path)` | Observar mudanças (async iterator) |
| `access(path, constants.R_OK)` | Verificar permissão (cuidado com corrida — ver abaixo) |

### Flags de abertura úteis

`'r'` ler · `'w'` truncar/criar · `'a'` anexar · `'wx'` criar **e falhar se existir** (evita sobrescrever).

### Condições de corrida (TOCTOU)

```js
// ✖ "Time of check to time of use": o arquivo pode mudar entre as duas linhas
if (await exists(file)) await readFile(file);

// ✔ Tente a operação e trate o erro
try { await readFile(file); } catch (e) { if (e.code !== 'ENOENT') throw e; }
```

## Sintaxe e principais características

```js
import { readFile, writeFile, mkdir } from 'node:fs/promises';

await mkdir('data', { recursive: true });
await writeFile('data/users.json', JSON.stringify([{ id: 1 }], null, 2));
const users = JSON.parse(await readFile('data/users.json', 'utf8'));
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Ler/escrever/anexar texto e JSON, `stat` e tratamento de `ENOENT`, em diretório temporário. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Listagem recursiva com `withFileTypes`, tamanho total por extensão, cópia sem sobrescrever (`wx`/`COPYFILE_EXCL`). |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Escrita atômica, `FileHandle` lendo em blocos e um "repositório JSON" seguro contra gravações concorrentes. |

## Explicação linha por linha

Trecho de `03-exemplo-avancado.js`:

```js
export async function writeFileAtomic(file, data) {
  const tmp = `${file}.${process.pid}.${randomUUID()}.tmp`; // 1
  try {
    await writeFile(tmp, data, { flag: 'wx' });             // 2
    await rename(tmp, file);                                // 3
  } catch (error) {
    await rm(tmp, { force: true });                         // 4
    throw error;
  }
}
```

1. Nome temporário único **no mesmo diretório** (rename só é atômico dentro do mesmo sistema de arquivos).
2. `wx` garante que não sobrescrevemos outro temporário.
3. `rename` substitui o destino de forma atômica: leitores veem o arquivo antigo **ou** o novo — nunca um pela metade, mesmo se o processo cair durante a gravação.
4. Em caso de falha, remove o lixo.

## Casos de uso reais

- Persistência simples em JSON (protótipos, CLIs, configuração) — veja o [projeto 04](../../../06-projetos-praticos/04-api-com-persistencia/README.md).
- Processamento de uploads e geração de relatórios.
- Ferramentas de build: copiar, limpar `dist/`, observar mudanças.

## Boas práticas

- Use `fs/promises` em servidores; `*Sync` só na inicialização ou em scripts.
- Trate erros por `error.code`, não pela mensagem.
- Valide caminhos vindos de usuários (`safeJoin` da [aula de path](../../08-modulo-path/README.md)).
- Feche `FileHandle`s (`await handle.close()` em `finally`, ou `await using` quando disponível).
- Para arquivos grandes, use streams em vez de `readFile`.

## Erros comuns e como evitá-los

| Erro | Causa | Correção |
|---|---|---|
| `ENOENT` | Arquivo/diretório inexistente | Criar diretórios com `recursive: true`; tratar o código |
| `EISDIR` | Tentou ler um diretório como arquivo | Verificar `stat().isFile()` |
| `EMFILE` | Muitos arquivos abertos ao mesmo tempo | Limitar concorrência; fechar handles |
| JSON corrompido após queda | Escrita não atômica | `writeFileAtomic` |
| `fs.exists` | Depreciado | `access` ou, melhor, tentar a operação |

## Vantagens e limitações

**Vantagens:** API completa, três estilos, operações recursivas nativas, `watch`, `glob` experimental.

**Limitações:** I/O de arquivo usa o thread pool (4 threads padrão): muitas operações simultâneas competem com `crypto`/`zlib`/`dns.lookup`; `fs.watch` tem diferenças entre plataformas.

## Comparação com alternativas

| Necessidade | Nativo | Pacote |
|---|---|---|
| Copiar/mover recursivo | `fs.cp` (estável no v22.3) | `fs-extra` |
| Glob | `fs.glob` (experimental no v22) | `fast-glob`, `globby` |
| Observar arquivos | `fs.watch` | `chokidar` (mais consistente entre SOs) |
| Escrita atômica | Implementação própria | `write-file-atomic` |

## Resumo

- Três estilos; prefira `fs/promises`.
- Trate erros por código; evite checar-e-depois-usar.
- Escrita atômica = temporário + `rename`.

## Checklist de aprendizagem

- [ ] Sei quando `readFileSync` é aceitável.
- [ ] Listei um diretório recursivamente com `withFileTypes`.
- [ ] Implementei escrita atômica.
- [ ] Sei o que são `ENOENT`, `EEXIST`, `EISDIR` e `EMFILE`.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [File system — documentação da API](https://nodejs.org/api/fs.html)
- [Promises API (`fs/promises`)](https://nodejs.org/api/fs.html#promises-api)
- [Reading files with Node.js — nodejs.org/learn](https://nodejs.org/en/learn/manipulating-files/reading-files-with-nodejs)
- [Common system errors](https://nodejs.org/api/errors.html#common-system-errors)
