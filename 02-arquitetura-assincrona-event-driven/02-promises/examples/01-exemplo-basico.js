/**
 * Exemplo 01 (básico) — Estados e encadeamento.
 *
 * Entrada:       nenhuma (operações simuladas com timers).
 * Processamento: cria Promises, encadeia then/catch/finally e observa estados.
 * Saída:         valores recebidos em cada etapa.
 */
import { setTimeout as delay } from 'node:timers/promises';
import { inspect } from 'node:util';

// 1) O executor roda imediatamente; resolve/reject só podem "valer" uma vez.
const promise = new Promise((resolve, reject) => {
  console.log('executor: rodando de forma síncrona');
  setTimeout(() => {
    resolve('primeiro valor');
    resolve('ignorado'); // sem efeito: a Promise já foi resolvida
    reject(new Error('ignorado também'));
  }, 30);
});

// util.inspect mostra o estado interno — útil para estudar (não use em lógica!).
console.log('estado inicial :', inspect(promise));

// 2) Encadeamento: cada then recebe o RETORNO do anterior.
const chain = promise
  .then((value) => {
    console.log('then 1 recebeu:', value);
    return value.length; // valor simples → próximo then recebe um número
  })
  .then((length) => {
    console.log('then 2 recebeu:', length);
    return delay(20, length * 2); // Promise → próximo then espera e recebe 28
  })
  .then((doubled) => {
    console.log('then 3 recebeu:', doubled);
    throw new Error('falha na etapa 3'); // exceção → vira rejeição
  })
  .then(() => console.log('NUNCA executa: a etapa anterior rejeitou'))
  .catch((error) => {
    console.log('catch recebeu :', error.message);
    return 'recuperado'; // catch também retorna → a corrente segue cumprida
  })
  .finally(() => console.log('finally       : sempre executa (não recebe valor)'));

const final = await chain;
console.log('valor final   :', final);
console.log('estado final  :', inspect(promise));
