# Exercícios — Módulo https

| Nível | Exercício | Tema |
|---|---|---|
| 2 — Aplicação prática | [exercise-01.js](exercise-01.js) | Inspecionar um certificado PEM (`X509Certificate`) |
| 3 — Resolução de problemas | [exercise-02.js](exercise-02.js) | Classificar erros de TLS em mensagens acionáveis |

Soluções: [solutions/](solutions/).

## Nível 1 — Fundamentos (sem arquivo)

Gere um certificado com o comando do README e abra-o com `openssl x509 -in cert.pem -text -noout`. Identifique: sujeito, emissor, validade e *Subject Alternative Name*. Por que sujeito e emissor são iguais?

## Nível 4 — Desafio de aplicação real

Implemente **mTLS**: gere uma CA própria, um certificado de servidor e um de cliente assinados por ela. Configure o servidor com `requestCert: true, rejectUnauthorized: true, ca` e mostre que um cliente sem certificado é recusado e um com certificado válido é aceito (use `req.socket.getPeerCertificate()` para identificar o cliente).
