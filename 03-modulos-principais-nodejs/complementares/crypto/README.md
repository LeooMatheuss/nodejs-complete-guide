# Complementar — `crypto`

> Criptografia aplicada com o módulo nativo: números aleatórios seguros, hashes, HMAC, armazenamento de senhas (`scrypt`), criptografia autenticada (AES-256-GCM) e comparação em tempo constante.

[⬅ os e process](../os-e-process/README.md) · [Módulo 03](../../README.md) · [Próximo complementar ➡](../buffer-e-stream/README.md)

## Objetivos de aprendizagem

- Gerar tokens e identificadores com `randomBytes`, `randomUUID` e `randomInt`.
- Diferenciar **hash**, **HMAC**, **KDF de senha** e **cifra**, e saber quando usar cada um.
- Armazenar senhas com `scrypt` + *salt* e verificá-las com `timingSafeEqual`.
- Assinar e validar webhooks com HMAC.
- Cifrar e decifrar dados com AES-256-GCM.

## Pré-requisitos

- [Buffer](../buffer-e-stream/README.md) (bytes, hex, base64) — pode ser estudado em paralelo.

## Introdução conceitual

**Finalidade:** `node:crypto` expõe primitivas do OpenSSL e a API **Web Crypto** (`crypto.subtle`, também global como `globalThis.crypto`).

| Necessidade | Primitiva | Exemplo |
|---|---|---|
| Identificador/token imprevisível | CSPRNG | `randomUUID()`, `randomBytes(32)` |
| Verificar integridade (checksum) | Hash (SHA-256) | Conferir download |
| Verificar integridade **e** autoria com segredo compartilhado | HMAC | Webhooks, cookies assinados |
| Armazenar senhas | KDF lenta com salt | `scrypt`, Argon2, bcrypt |
| Confidencialidade | Cifra autenticada | AES-256-GCM, ChaCha20-Poly1305 |
| Assinatura com chave pública | RSA/ECDSA/Ed25519 | `sign`/`verify`, JWT RS256/EdDSA |

> ⚠ **Regra de ouro:** não invente protocolos criptográficos. Use primitivas de alto nível e bibliotecas consolidadas; este material ensina os **fundamentos** para usá-las corretamente.

## Como funciona

### Por que não usar SHA-256 para senhas?

Hashes como SHA-256 são **rápidos** — bilhões por segundo em GPUs. Um vazamento de banco permite testar dicionários inteiros. KDFs de senha (`scrypt`, Argon2, bcrypt) são **intencionalmente lentas e caras em memória**, e o **salt** aleatório por usuário impede tabelas pré-computadas.

### Comparação em tempo constante

`a === b` para strings retorna assim que encontra o primeiro caractere diferente. Um atacante pode medir esse tempo e descobrir o valor byte a byte (*timing attack*). `crypto.timingSafeEqual(bufA, bufB)` compara sempre todos os bytes (exige buffers do mesmo tamanho).

### AES-256-GCM

- Chave de 32 bytes; **IV (nonce) de 12 bytes único por mensagem** — nunca reutilize um IV com a mesma chave.
- Produz o texto cifrado **e** uma *auth tag* (16 bytes) que detecta qualquer alteração.
- Armazene `iv + tag + ciphertext` juntos; a chave fica fora (variável de ambiente, KMS, cofre).

## Sintaxe e principais características

| API | Uso |
|---|---|
| `randomUUID()` / `randomBytes(n)` / `randomInt(min, max)` | Aleatoriedade segura |
| `createHash('sha256').update(data).digest('hex')` | Hash |
| `hash('sha256', data)` | Atalho de uma chamada (v21.7+/v20.12+) |
| `createHmac('sha256', key).update(data).digest()` | HMAC |
| `scrypt(password, salt, 64, opts, cb)` / `scryptSync` | Derivação de chave de senha |
| `timingSafeEqual(a, b)` | Comparação em tempo constante |
| `createCipheriv('aes-256-gcm', key, iv)` / `createDecipheriv` | Cifra simétrica |
| `generateKeyPairSync('ed25519')`, `sign`, `verify` | Assinaturas |
| `crypto.subtle` / `globalThis.crypto` | Web Crypto API |

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Aleatoriedade segura × `Math.random`, hashes e checksum de arquivo com stream. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Senhas com `scrypt` (formato armazenável) e webhooks com HMAC + `timingSafeEqual`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | AES-256-GCM (cifrar, decifrar, detectar adulteração) e assinatura Ed25519. |

## Explicação linha por linha

Trecho de `02-exemplo-intermediario.js`:

```js
export async function hashPassword(password) {
  const salt = randomBytes(16);                                  // 1
  const key = await scryptAsync(password.normalize('NFKC'), salt, KEYLEN, PARAMS); // 2
  return `scrypt$${PARAMS.N}$${PARAMS.r}$${PARAMS.p}$${salt.toString('base64')}$${key.toString('base64')}`; // 3
}
```

1. Salt aleatório e **único por senha**: duas pessoas com a mesma senha terão hashes diferentes.
2. `normalize('NFKC')` evita que "é" composto e "é" pré-composto (Unicode) gerem hashes diferentes. Os parâmetros `N`, `r`, `p` definem custo de CPU/memória.
3. O resultado guarda **algoritmo, parâmetros, salt e hash** — permite aumentar o custo no futuro e ainda verificar hashes antigos.

## Casos de uso reais

- Tokens de redefinição de senha e chaves de API (`randomBytes(32).toString('base64url')`).
- Validação de webhooks (Stripe, GitHub e outros usam HMAC-SHA256 no cabeçalho).
- Cifrar campos sensíveis no banco (CPF, tokens de terceiros).
- Integridade de arquivos (checksum SHA-256 de releases).

## Boas práticas

- Nunca use `Math.random()` para nada relacionado a segurança.
- Senhas: `scrypt` (nativo) ou Argon2id (pacote); nunca hash rápido, nunca cifra reversível.
- Compare segredos com `timingSafeEqual`.
- Gere IV novo a cada cifragem; use cifras **autenticadas** (GCM), não CBC sem MAC.
- Guarde chaves fora do código e do repositório; planeje rotação.
- Inclua *timestamp* na assinatura de webhooks para impedir *replay*.

## Erros comuns e como evitá-los

| Erro | Risco | Correção |
|---|---|---|
| MD5/SHA-1 para segurança | Colisões conhecidas | SHA-256+ |
| SHA-256 para senhas | Quebra rápida por força bruta | `scrypt`/Argon2 com salt |
| Reutilizar IV no GCM | Quebra total da confidencialidade/autenticidade | IV aleatório de 12 bytes por mensagem |
| `===` para comparar assinaturas | Timing attack | `timingSafeEqual` |
| `timingSafeEqual` com tamanhos diferentes | Lança `RangeError` | Verificar tamanho antes (não é segredo) |
| Chave derivada de texto curto (`'minha-chave'`) | Chave fraca | 32 bytes aleatórios ou KDF adequada |

## Vantagens e limitações

**Vantagens:** OpenSSL embutido, sem dependências, operações pesadas (`scrypt`, `pbkdf2`) rodam no thread pool sem bloquear o loop (nas versões assíncronas).

**Limitações:** API de baixo nível — fácil de usar errado; Argon2 não é nativo; gestão de chaves está fora do escopo do módulo.

## Comparação com alternativas

| Necessidade | Nativo | Pacote |
|---|---|---|
| Senhas | `scrypt` | `argon2`, `bcrypt` |
| JWT | HMAC/assinaturas manuais | `jose` (recomendado: implementa as RFCs) |
| Criptografia de alto nível | `createCipheriv` | `libsodium-wrappers` |

## Resumo

- Aleatório seguro: `randomBytes`/`randomUUID`. Integridade: hash. Autenticidade com segredo: HMAC.
- Senhas: KDF lenta + salt + `timingSafeEqual`.
- Confidencialidade: AES-256-GCM com IV único e verificação da tag.

## Checklist de aprendizagem

- [ ] Sei escolher entre hash, HMAC, KDF e cifra para um problema.
- [ ] Implementei hash e verificação de senha com `scrypt`.
- [ ] Validei um webhook com HMAC e `timingSafeEqual`.
- [ ] Cifrei e decifrei com AES-256-GCM e detectei adulteração.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [Crypto — documentação da API](https://nodejs.org/api/crypto.html)
- [Web Crypto API no Node.js](https://nodejs.org/api/webcrypto.html)
- [OWASP — Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP — Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
