/**
 * Exemplo 01 (básico) — Callbacks síncronos × assíncronos e error-first.
 *
 * Entrada:       data/orders.json e um arquivo inexistente.
 * Processamento: leitura assíncrona com fs.readFile (API de callback).
 * Saída:         ordem dos logs e tratamento de sucesso/erro.
 */
import { readFile } from 'node:fs';
import path from 'node:path';

// 1) Callback SÍNCRONO: map chama a função imediatamente, para cada item.
const doubled = [1, 2, 3].map((n) => n * 2);
console.log('map (síncrono):', doubled);

// 2) Callback ASSÍNCRONO com convenção error-first.
const ordersPath = path.join(import.meta.dirname, 'data', 'orders.json');

readFile(ordersPath, 'utf8', (err, text) => {
  if (err) {
    console.error('Falha ao ler pedidos:', err.message);
    return; // não continua após erro
  }
  const orders = JSON.parse(text);
  console.log(`readFile (assíncrono): ${orders.length} pedidos carregados`);
});

// 3) Erro de I/O: o erro chega como 1º argumento — não como exceção.
readFile(path.join(import.meta.dirname, 'nao-existe.json'), 'utf8', (err) => {
  // err.code identifica o tipo de erro do sistema: ENOENT = arquivo não encontrado.
  console.log(`erro esperado tratado: ${err.code}`);
});

console.log('fim do script síncrono — os callbacks assíncronos rodam depois disto');
