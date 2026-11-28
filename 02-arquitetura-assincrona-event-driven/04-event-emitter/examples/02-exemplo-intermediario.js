/**
 * Exemplo 02 (intermediário) — Eventos de domínio desacoplados.
 *
 * Cenário: ao registrar um pedido, vários subsistemas precisam reagir
 * (e-mail, estoque, auditoria) sem que o serviço de pedidos os conheça.
 */
import { EventEmitter } from 'node:events';

class OrderService extends EventEmitter {
  #seq = 0;

  place(order) {
    if (!order.items?.length) {
      this.emit('error', new Error(`pedido de ${order.customer} está vazio`));
      return null;
    }
    const placed = { ...order, id: ++this.#seq, status: 'placed', at: new Date().toISOString() };
    this.emit('order:placed', placed);
    return placed;
  }

  cancel(id, reason) {
    this.emit('order:cancelled', { id, reason });
  }
}

// Subsistemas independentes — cada um poderia estar em seu próprio módulo.
const stock = new Map([['A1', 10], ['B7', 1]]);

function registerEmailNotifier(service) {
  service.on('order:placed', (o) => console.log(`[email] confirmação enviada para ${o.customer} (pedido #${o.id})`));
}
function registerStockUpdater(service) {
  service.on('order:placed', (o) => {
    for (const { sku, qty } of o.items) stock.set(sku, (stock.get(sku) ?? 0) - qty);
    console.log('[estoque] atualizado:', Object.fromEntries(stock));
  });
}
function registerAudit(service) {
  const log = [];
  for (const event of ['order:placed', 'order:cancelled']) {
    service.on(event, (payload) => log.push({ event, id: payload.id }));
  }
  return log;
}

const orders = new OrderService();
registerEmailNotifier(orders);
registerStockUpdater(orders);
const audit = registerAudit(orders);

// Sem este listener, o pedido vazio abaixo derrubaria o processo.
orders.on('error', (err) => console.error('[erro tratado]', err.message));

orders.place({ customer: 'Ana', items: [{ sku: 'A1', qty: 2 }] });
orders.place({ customer: 'Bruno', items: [] });
orders.place({ customer: 'Carla', items: [{ sku: 'B7', qty: 1 }] });
orders.cancel(1, 'cliente desistiu');

console.log('[auditoria]', audit);
