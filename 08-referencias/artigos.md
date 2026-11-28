# Artigos e guias de terceiros

[⬅ Referências](README.md)

> Material de **terceiros**: não é documentação normativa. Selecionado por ser mantido por organizações ou autores amplamente reconhecidos.

## Segurança

| Título | Fonte | Link | Relevância |
|---|---|---|---|
| Node.js Security Cheat Sheet | OWASP | <https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html> | Lista prática de riscos e mitigações específicas do Node |
| Password Storage Cheat Sheet | OWASP | <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html> | Escolha de algoritmos e parâmetros para senhas |
| Cross Site Scripting Prevention | OWASP | <https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html> | Escape por contexto em templates |
| Cross-Site Request Forgery Prevention | OWASP | <https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html> | Proteção de formulários com sessão |
| HTTP Security Response Headers | OWASP | <https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html> | Cabeçalhos de segurança (base do helmet) |
| Server Side Request Forgery Prevention | OWASP | <https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html> | Validar URLs fornecidas por usuários |
| OS Command Injection Defense | OWASP | <https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html> | Uso seguro de `child_process` |
| OWASP Top 10 | OWASP | <https://owasp.org/www-project-top-ten/> | Os riscos mais críticos em aplicações web |

## Assincronismo e Event Loop

| Título | Autor/Fonte | Link | Relevância |
|---|---|---|---|
| Tasks, microtasks, queues and schedules | Jake Archibald | <https://jakearchibald.com/2015/tasks-microtasks-queues-and-schedules/> | Explicação clássica de microtasks × macrotasks (foco no navegador; conceitos se aplicam ao Node com as diferenças vistas no Módulo 02) |
| Using promises | MDN | <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises> | Guia completo de Promises |

## Arquitetura e boas práticas

| Título | Autor/Fonte | Link | Relevância |
|---|---|---|---|
| Node.js Best Practices | Yoni Goldberg e colaboradores | <https://github.com/goldbergyoni/nodebestpractices> | Compilação extensa e comentada de práticas para produção |
| The Twelve-Factor App | Adam Wiggins (Heroku) | <https://12factor.net/> | Configuração por ambiente, processos descartáveis, logs como fluxos |
