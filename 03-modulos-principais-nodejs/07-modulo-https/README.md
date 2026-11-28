# 07 — Módulo `https`

> HTTP sobre TLS: como o Node cria servidores e clientes HTTPS, o papel de certificados, chaves e autoridades certificadoras (CAs), e por que **nunca** desativar a verificação de certificados.

[⬅ Aula anterior](../06-modulo-http/README.md) · [Módulo 03](../README.md) · [Próxima aula ➡](../08-modulo-path/README.md)

## Objetivos de aprendizagem

- Explicar o que o TLS garante: **confidencialidade**, **integridade** e **autenticidade**.
- Criar um servidor com `https.createServer({ key, cert })`.
- Fazer requisições HTTPS confiando em uma CA específica (`ca`) — o jeito certo de lidar com certificados internos.
- Reconhecer erros de TLS (`DEPTH_ZERO_SELF_SIGNED_CERT`, `ERR_TLS_CERT_ALTNAME_INVALID`, `CERT_HAS_EXPIRED`).
- Decidir onde terminar o TLS em produção (aplicação × proxy reverso).

## Pré-requisitos

- [Módulo `http`](../06-modulo-http/README.md).
- OpenSSL instalado para gerar certificados de desenvolvimento (opcional).

## Introdução conceitual

**Finalidade:** o módulo `node:https` tem a **mesma API** do `node:http`, mas cada conexão passa por um *handshake* TLS (implementado pelo módulo `node:tls`, sobre OpenSSL).

1. O cliente se conecta e envia as versões/algoritmos suportados e o nome do servidor (**SNI**).
2. O servidor responde com seu **certificado** (chave pública + identidade, assinados por uma CA).
3. O cliente **verifica**: a cadeia de assinaturas termina numa CA confiável? O nome (`localhost`, `api.exemplo.com`) consta no campo *Subject Alternative Name*? Está dentro da validade?
4. As partes derivam chaves de sessão e passam a trocar dados cifrados.

Sem o passo 3, a criptografia **não protege contra ataques man-in-the-middle**: você estaria cifrando dados para um impostor.

## Como funciona

| API | Papel |
|---|---|
| `https.createServer({ key, cert, [ca], [minVersion] }, handler)` | Servidor HTTPS |
| `https.request(url, { ca, agent, ... })` / `https.get` | Cliente |
| `new https.Agent({ ca, keepAlive })` | Configuração de TLS reutilizável |
| `tls.rootCertificates` | CAs embutidas no Node (Mozilla CA store) |
| `NODE_EXTRA_CA_CERTS=/caminho/ca.pem` | Adiciona CAs (ex.: CA corporativa) sem alterar código |
| `--use-system-ca` | Usa o repositório de certificados do sistema operacional (disponível em versões recentes; consulte a documentação da sua versão) |
| `fetch` | Também valida certificados; para CAs customizadas use `NODE_EXTRA_CA_CERTS` |

### Gerando um certificado de desenvolvimento

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 7 \
  -keyout key.pem -out cert.pem \
  -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
```

> Para desenvolvimento local frequente, a ferramenta [mkcert](https://github.com/FiloSottile/mkcert) cria uma CA local confiável pelo sistema. Em produção, use certificados de uma CA pública (por exemplo, [Let's Encrypt](https://letsencrypt.org/)).

## Sintaxe e principais características

```js
import https from 'node:https';
import { readFileSync } from 'node:fs';

const server = https.createServer(
  { key: readFileSync('key.pem'), cert: readFileSync('cert.pem'), minVersion: 'TLSv1.2' },
  (req, res) => res.end('seguro'),
);
server.listen(8443);

// Cliente confiando explicitamente na CA (aqui, o próprio certificado autoassinado):
https.get('https://localhost:8443', { ca: readFileSync('cert.pem') }, (res) => res.pipe(process.stdout));
```

## Exemplos de código

| Arquivo | Nível | O que demonstra |
|---|---|---|
| [01-exemplo-basico.js](examples/01-exemplo-basico.js) | Básico | Inspeciona o repositório de CAs do Node e a URL de uma conexão segura. |
| [02-exemplo-intermediario.js](examples/02-exemplo-intermediario.js) | Intermediário | Servidor HTTPS com certificado autoassinado gerado na hora (OpenSSL) e cliente que confia via `ca`. |
| [03-exemplo-avancado.js](examples/03-exemplo-avancado.js) | Avançado | Requisição HTTPS real para nodejs.org e leitura do certificado do servidor (requer internet). |

O exemplo 02 precisa do `openssl` no PATH; sem ele, explica como gerar os arquivos e termina sem erro. O exemplo 03 é marcado como `@requires-network` e não roda na validação automática por padrão.

## Explicação linha por linha

Trecho de `02-exemplo-intermediario.js`:

```js
// ✖ O que NÃO fazer:
await get(url, { rejectUnauthorized: false });  // 1

// ✔ O que fazer:
await get(url, { ca: cert });                   // 2
await get(url).catch((e) => e.code);            // 3
```

1. `rejectUnauthorized: false` (ou `NODE_TLS_REJECT_UNAUTHORIZED=0`) aceita **qualquer** certificado — inclusive o de um atacante. É o equivalente a tirar o cadeado da porta. O Node emite um aviso quando a variável de ambiente é usada.
2. `ca` diz ao cliente: "confie em certificados assinados **por esta** CA" — a verificação continua ativa, apenas com outra raiz de confiança.
3. Sem `ca`, o cliente rejeita o certificado autoassinado com `DEPTH_ZERO_SELF_SIGNED_CERT` — o comportamento correto e desejado.

## Casos de uso reais

- APIs internas com CA corporativa (`NODE_EXTRA_CA_CERTS`).
- mTLS (*mutual TLS*) entre microsserviços: servidor exige certificado do cliente (`requestCert: true`, `ca`).
- Ambientes de desenvolvimento que precisam de HTTPS (cookies `Secure`, Service Workers, OAuth).

## Boas práticas

- **Nunca** use `rejectUnauthorized: false` ou `NODE_TLS_REJECT_UNAUTHORIZED=0` fora de um teste descartável — e mesmo assim prefira `ca`.
- Defina `minVersion: 'TLSv1.2'` (ou 1.3) no servidor.
- Não versione chaves privadas (`*.pem`, `*.key` já estão no `.gitignore` deste repositório).
- Em produção, é comum terminar o TLS em um proxy reverso/balanceador (Nginx, Caddy, load balancer da nuvem) e usar HTTP na rede interna protegida — avalie conforme seu modelo de ameaças.
- Renove certificados automaticamente (ACME/Let's Encrypt) e monitore a validade.

## Erros comuns e como evitá-los

| Código | Significado | Solução correta |
|---|---|---|
| `DEPTH_ZERO_SELF_SIGNED_CERT` / `SELF_SIGNED_CERT_IN_CHAIN` | Certificado (ou cadeia) não assinado por CA confiável | Fornecer a CA (`ca`, `NODE_EXTRA_CA_CERTS`) |
| `UNABLE_TO_VERIFY_LEAF_SIGNATURE` | Servidor não enviou a cadeia intermediária | Configurar o *fullchain* no servidor |
| `ERR_TLS_CERT_ALTNAME_INVALID` | Nome acessado não está no SAN do certificado | Emitir certificado com o nome correto |
| `CERT_HAS_EXPIRED` | Certificado vencido | Renovar |

## Vantagens e limitações

**Vantagens:** mesma API do `http`, TLS moderno via OpenSSL, controle fino (SNI, mTLS, ciphers).

**Limitações:** gerenciamento de certificados e renovação fica por sua conta; TLS consome CPU no processo Node — por isso muitas arquiteturas delegam ao proxy.

## Comparação com alternativas

| Onde terminar o TLS | Prós | Contras |
|---|---|---|
| No próprio Node (`https`) | Criptografia ponta a ponta, menos peças | Gestão de certificados na aplicação |
| Proxy reverso (Nginx/Caddy) | Renovação automática, HTTP/2/3, cache | Tráfego interno em claro, a menos que se use TLS também internamente |
| Load balancer gerenciado | Zero manutenção de certificados | Dependência do provedor |

## Resumo

- `https` = `http` + TLS; requer `key` e `cert` no servidor.
- A segurança vem da **verificação do certificado**, não só da criptografia.
- Para CAs privadas use `ca`/`NODE_EXTRA_CA_CERTS`; nunca desative a verificação.

## Checklist de aprendizagem

- [ ] Gerei um certificado autoassinado com SAN para `localhost`.
- [ ] Subi um servidor HTTPS e acessei com `ca`.
- [ ] Sei explicar por que `rejectUnauthorized: false` é perigoso.
- [ ] Sei interpretar os erros de TLS mais comuns.
- [ ] Resolvi os [exercícios](exercises/README.md).

## Referências oficiais

- [HTTPS — documentação da API](https://nodejs.org/api/https.html)
- [TLS (SSL) — documentação da API](https://nodejs.org/api/tls.html)
- [`NODE_EXTRA_CA_CERTS`](https://nodejs.org/api/cli.html#node_extra_ca_certsfile)
- [Let's Encrypt — How It Works](https://letsencrypt.org/how-it-works/)
