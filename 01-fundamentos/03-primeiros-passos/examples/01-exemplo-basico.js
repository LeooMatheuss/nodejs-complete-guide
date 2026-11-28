/**
 * Exemplo 01 (básico) — Uma CLI de verdade com util.parseArgs.
 *
 * Entrada:  argumentos de linha de comando.
 *   node examples/01-exemplo-basico.js --name Ana --times 2
 *   node examples/01-exemplo-basico.js -n Ana -t 3 --shout
 *   node examples/01-exemplo-basico.js --help
 * Processamento: valida e converte os argumentos.
 * Saída: saudação em stdout; erros em stderr com código de saída 2.
 */
import { parseArgs } from 'node:util';

const HELP = `Uso: node 01-exemplo-basico.js [opções]

  -n, --name <nome>   nome a saudar (padrão: mundo)
  -t, --times <n>     repetições, inteiro ≥ 1 (padrão: 1)
  -s, --shout         saudação em maiúsculas
  -h, --help          mostra esta ajuda`;

let values;
try {
  ({ values } = parseArgs({
    options: {
      name: { type: 'string', short: 'n', default: 'mundo' },
      times: { type: 'string', short: 't', default: '1' },
      shout: { type: 'boolean', short: 's', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
    strict: true, // opção desconhecida → erro (em vez de ser ignorada)
  }));
} catch (error) {
  // Erros de uso vão para stderr; o código 2 sinaliza "uso incorreto".
  console.error(`Erro: ${error.message}\n\n${HELP}`);
  process.exitCode = 2;
}

if (values?.help) {
  console.log(HELP);
} else if (values) {
  const times = Number(values.times);
  if (!Number.isInteger(times) || times < 1) {
    console.error('Erro: --times deve ser um inteiro ≥ 1');
    process.exitCode = 2;
  } else {
    const greeting = `Olá, ${values.name}!`;
    for (let i = 0; i < times; i++) console.log(values.shout ? greeting.toUpperCase() : greeting);
  }
}
