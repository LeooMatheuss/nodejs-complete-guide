# Integrador — NPM

**Exercício:** [exercise-01.js](exercise-01.js) · **Solução:** [solutions/solution-01.js](solutions/solution-01.js)

Escrever um **auditor de consistência** entre `package.json` e `package-lock.json` — verificação útil em CI antes de `npm ci`: dependências declaradas e não instaladas, versões instaladas fora do intervalo declarado, pacotes duplicados em `dependencies` e `devDependencies`, intervalos perigosos (`*`, `latest`) e `engines` incoerente com o `.nvmrc`.

Aulas relacionadas: [Inicializando projetos](../../04-npm/11-inicializando-projeto/README.md) · [Instalando dependências](../../04-npm/12-instalando-dependencias/README.md) · [SemVer e manutenção](../../04-npm/13-gerenciando-dependencias/README.md)
