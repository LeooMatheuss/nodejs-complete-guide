/**
 * Exemplo 02 (intermediário) — Observar erros (métricas) × tratar erros.
 */
import { EventEmitter, errorMonitor } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';

const metrics = { errors: 0 };

class PaymentGateway extends EventEmitter {
  constructor() {
    super({ captureRejections: true }); // rejeições de listeners async → tratadas abaixo
  }
  charge(amount) {
    if (amount <= 0) return this.emit('error', new RangeError(`valor inválido: ${amount}`));
    this.emit('charged', { amount });
  }
  // Com captureRejections, se este método existir, ele recebe as rejeições
  // em vez de o erro ser emitido como 'error'.
  [Symbol.for('nodejs.rejection')](error, eventName) {
    console.log(`[rejeição capturada no evento "${eventName}"]`, error.message);
  }
}

const gateway = new PaymentGateway();

// errorMonitor roda ANTES dos listeners de 'error' e não "consome" o erro.
gateway.on(errorMonitor, () => metrics.errors++);
gateway.on('error', (error) => console.log('[tratado]', error.name, error.message));

// Listener async que falha: vai para o método Symbol.for('nodejs.rejection').
gateway.on('charged', async ({ amount }) => {
  await delay(1);
  if (amount > 1000) throw new Error('falha ao enviar recibo por e-mail');
  console.log(`[recibo] enviado para cobrança de R$ ${amount}`);
});

gateway.charge(50);
gateway.charge(-10);
gateway.charge(5000);
await delay(10);
console.log('métricas:', metrics);
