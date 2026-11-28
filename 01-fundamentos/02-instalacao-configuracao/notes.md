# Anotações — Instalação e configuração

## Comandos que uso no dia a dia

```bash
nvm ls            # versões instaladas
nvm install --lts
node --watch app.js
node --env-file=.env app.js
```

## Precedência de configuração (do mais forte para o mais fraco)

1. Variáveis definidas no ambiente real (shell, CI, contêiner).
2. Arquivo `.env` carregado (`--env-file` / `loadEnvFile`).
3. Valores padrão no código.

## Minhas observações

<!-- anotações pessoais -->
