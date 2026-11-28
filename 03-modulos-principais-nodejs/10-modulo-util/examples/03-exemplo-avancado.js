/**
 * Exemplo 03 (avançado) — Logs seguros, depreciação e debuglog.
 *
 *   NODE_DEBUG=billing node examples/03-exemplo-avancado.js
 */
import util, { inspect } from 'node:util';

// debuglog: só escreve se NODE_DEBUG contiver "billing".
const debug = util.debuglog('billing');

class Credential {
  #token;
  constructor(user, token) {
    this.user = user;
    this.#token = token;
  }
  authorize() {
    return `Bearer ${this.#token}`;
  }
  // Representação em console.log / util.inspect.
  [inspect.custom](depth, options, inspectFn) {
    if (depth < 0) return options.stylize('[Credential]', 'special');
    const masked = `${this.#token.slice(0, 4)}…`;
    return `Credential ${inspectFn({ user: this.user, token: masked }, options)}`;
  }
  // Representação em JSON.stringify (ex.: logs estruturados).
  toJSON() {
    return { user: this.user, token: '[REDACTED]' };
  }
}

const cred = new Credential('ana', 'sk_test_51H8abcdefghijklmnop');
console.log('console.log    :', cred);
console.log('aninhado       :', { request: { auth: { cred } } });
console.log('JSON.stringify :', JSON.stringify({ cred }));
debug('autorizando usuário %s', cred.user); // aparece só com NODE_DEBUG=billing

// deprecate: avisa UMA vez por processo (código ajuda a filtrar/silenciar).
function calculateTaxLegacy(value) {
  return value * 0.1;
}
const calculateTax = util.deprecate(
  calculateTaxLegacy,
  'calculateTax() está depreciada; use calculateTaxes({ value, region }).',
  'DEP_GUIA_001',
);
process.on('warning', (w) => console.log(`aviso capturado: ${w.name} [${w.code}] ${w.message}`));
console.log('imposto        :', calculateTax(100), calculateTax(200)); // aviso emitido só na 1ª chamada

// styleText: estilos ANSI sem dependências (o terminal pode ignorar se não suportar cores).
console.log(util.styleText('green', '✔ sucesso'), util.styleText(['bold', 'red'], '✖ falha'));
