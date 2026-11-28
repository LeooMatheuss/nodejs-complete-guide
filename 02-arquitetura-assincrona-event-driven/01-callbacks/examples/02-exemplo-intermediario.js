/**
 * Exemplo 02 (intermediário) — Do callback hell à composição legível.
 *
 * Fluxo real: ler pedidos → calcular totais → gravar relatório → ler de volta.
 * Entrada:  data/orders.json.
 * Saída:    relatório em um diretório temporário do SO (removido ao final).
 */
import { readFile, writeFile, mkdtemp, rm } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ordersPath = path.join(import.meta.dirname, 'data', 'orders.json');
const orderTotal = (order) => order.items.reduce((sum, i) => sum + i.qty * i.price, 0);

// ——— Versão 1: callback hell (pirâmide da perdição) ———
function reportPyramid(done) {
  readFile(ordersPath, 'utf8', (err, text) => {
    if (err) return done(err);
    let orders;
    try { orders = JSON.parse(text); } catch (e) { return done(e); }
    mkdtemp(path.join(tmpdir(), 'orders-'), (err, dir) => {
      if (err) return done(err);
      const out = path.join(dir, 'report.json');
      const report = orders.map((o) => ({ id: o.id, total: orderTotal(o) }));
      writeFile(out, JSON.stringify(report), (err) => {
        if (err) return done(err);
        readFile(out, 'utf8', (err, saved) => {
          if (err) return done(err);
          rm(dir, { recursive: true }, (err) => {
            if (err) return done(err);
            done(null, JSON.parse(saved));
          });
        });
      });
    });
  });
}

// ——— Versão 2: mesma lógica com funções nomeadas e responsabilidade única ———
function loadOrders(file, done) {
  readFile(file, 'utf8', (err, text) => {
    if (err) return done(err);
    let orders;
    try {
      orders = JSON.parse(text);
    } catch (parseError) {
      return done(parseError);
    }
    done(null, orders); // fora do try: exceções do chamador não são capturadas aqui
  });
}

function buildReport(orders) {
  return orders.map((o) => ({ id: o.id, customer: o.customer, total: orderTotal(o) }));
}

function saveAndVerify(report, done) {
  mkdtemp(path.join(tmpdir(), 'orders-'), (err, dir) => {
    if (err) return done(err);
    const out = path.join(dir, 'report.json');
    const cleanup = (error, value) => rm(dir, { recursive: true, force: true }, () => done(error, value));
    writeFile(out, JSON.stringify(report, null, 2), (err) => {
      if (err) return cleanup(err);
      readFile(out, 'utf8', (err, saved) => (err ? cleanup(err) : cleanup(null, JSON.parse(saved))));
    });
  });
}

function reportNamed(done) {
  loadOrders(ordersPath, (err, orders) => {
    if (err) return done(err);
    saveAndVerify(buildReport(orders), done);
  });
}

reportPyramid((err, report) => {
  if (err) return console.error('pirâmide falhou:', err);
  console.log('Versão pirâmide :', report);

  reportNamed((err, report) => {
    if (err) return console.error('versão nomeada falhou:', err);
    console.log('Versão nomeada  :', report);
  });
});
