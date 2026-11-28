# Como contribuir

Obrigado pelo interesse! Este é um repositório pessoal de estudos, mas correções e sugestões são bem-vindas.

## Tipos de contribuição

- Correções técnicas (comportamento incorreto, API depreciada, diferença entre versões do Node).
- Links quebrados ou referências melhores (sempre com fonte verificável).
- Novos exemplos ou exercícios que sigam o padrão das aulas.
- Erros de português e de formatação.

## Padrões

### Conteúdo

- Documentação em **português brasileiro**; nomes de arquivos, variáveis e funções em **inglês**.
- Todo README de aula contém as 15 seções verificadas por `npm run validate:structure` (veja `scripts/curriculum.js`).
- Diferencie claramente documentação **oficial**, material de **terceiros** e **observações pessoais**.
- **Não invente referências.** Todo link deve existir (`npm run validate:external-links`).
- Informe diferenças entre versões do Node quando relevantes.
- Não apresente práticas inseguras como recomendação; se mostrar algo inseguro para fins didáticos, sinalize claramente.

### Código

- JavaScript moderno, ES Modules (`.cjs` apenas para demonstrar CommonJS).
- Prefira módulos nativos (prefixo `node:`); dependências externas só quando indispensáveis.
- Exemplos executáveis individualmente, terminando com código 0, sem depender de rede (marque com `// @requires-network` quando inevitável).
- Exercícios: enunciado completo no cabeçalho (`Enunciado`, `Objetivo`, `Requisitos`, `Restrições`, `Resultado esperado`, `Critérios de avaliação`, nível) e testes no final; soluções em `exercises/solutions/` exportando as mesmas funções.
- Nada de segredos, tokens, `.env` reais ou `node_modules` no Git.

## Fluxo

1. Crie um branch: `git switch -c docs/corrige-aula-promises`.
2. Faça as alterações.
3. Rode `npm run validate` e `npm test`.
4. Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/):
   - `docs: explica fases do event loop`
   - `feat: adiciona exemplo de worker pool`
   - `fix: corrige ordem de nextTick em ESM`
   - `test: adiciona testes de persistência`
   - `chore: atualiza scripts de validação`
5. Abra um pull request descrevendo o que mudou e como foi validado.
