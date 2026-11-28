/**
 * Exemplo 01 (básico) — format, inspect, types e isDeepStrictEqual.
 */
import util from 'node:util';

// format: placeholders estilo printf.
console.log(util.format('%s comprou %d itens por %f (pedido %j) %%', 'Ana', 3, 59.9, { id: 42 }));

// inspect: como o console.log enxerga os objetos.
const order = {
  id: 42,
  customer: { name: 'Ana', address: { city: 'Recife', geo: { lat: -8.05, lng: -34.9 } } },
  items: Array.from({ length: 150 }, (_, i) => i),
};
order.self = order; // referência circular: JSON.stringify falharia, inspect não
console.log('\ninspect padrão (depth 2):\n', util.inspect(order, { maxArrayLength: 5 }));
console.log('\ninspect depth:null, compacto, chaves ordenadas:\n', util.inspect(order.customer, { depth: null, compact: true, sorted: true }));

try {
  JSON.stringify(order);
} catch (error) {
  console.log('\nJSON.stringify →', error.message.split('\n')[0]);
}

// util.types: checagens confiáveis.
const values = [Promise.resolve(1), new Date(), /abc/, new Proxy({}, {}), new Error('x'), new Map(), async () => {}];
console.log('\nutil.types:');
for (const v of values) {
  const checks = ['isPromise', 'isDate', 'isRegExp', 'isProxy', 'isNativeError', 'isMap', 'isAsyncFunction'].filter((fn) => util.types[fn](v));
  console.log(`  ${util.inspect(v, { depth: 0 }).slice(0, 30).padEnd(32)} → ${checks.join(', ')}`);
}

// isDeepStrictEqual: igualdade estrutural (tipos e protótipos importam).
console.log('\nisDeepStrictEqual:');
console.log('  {a:[1,2]} vs {a:[1,2]}  →', util.isDeepStrictEqual({ a: [1, 2] }, { a: [1, 2] }));
console.log("  {a:1} vs {a:'1'}        →", util.isDeepStrictEqual({ a: 1 }, { a: '1' }));
console.log('  new Set([1,2]) vs [1,2] →', util.isDeepStrictEqual(new Set([1, 2]), [1, 2]));
console.log('  getSystemErrorName(-2)  →', util.getSystemErrorName(-2));
