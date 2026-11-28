/**
 * Exemplo 01 (básico) — URL e URLSearchParams.
 */
import { fileURLToPath, pathToFileURL } from 'node:url';

const url = new URL('https://ana:segredo@api.exemplo.com:8443/v1/pedidos?status=pago&page=2#topo');
const parts = ['protocol', 'username', 'password', 'hostname', 'port', 'host', 'origin', 'pathname', 'search', 'hash'];
for (const p of parts) console.log(`${p.padEnd(9)}: ${url[p]}`);

console.log('\n— searchParams —');
console.log("get('page')      :", url.searchParams.get('page'), `(tipo ${typeof url.searchParams.get('page')})`);
url.searchParams.set('q', 'café & pão');
url.searchParams.append('tag', 'a');
url.searchParams.append('tag', 'b');
url.searchParams.delete('status');
console.log("getAll('tag')    :", url.searchParams.getAll('tag'));
console.log('search codificada:', url.search);
console.log('como objeto      :', Object.fromEntries(url.searchParams)); // atenção: perde valores repetidos

console.log('\n— Montando a partir de um objeto —');
const params = new URLSearchParams({ city: 'São Paulo', limit: 10, sort: 'price' });
console.log(`https://api.exemplo.com/hoteis?${params}`);

console.log('\n— URLs relativas (base obrigatória) —');
console.log(new URL('../imagens/logo.png', 'https://site.com/blog/posts/1').href);
console.log(new URL('//cdn.com/x.js', 'https://site.com').href, '← relativa ao protocolo');
console.log("canParse('/sem-base'):", URL.canParse('/sem-base'), '| com base:', URL.canParse('/sem-base', 'http://x'));

console.log('\n— file:// —');
const here = pathToFileURL(import.meta.filename);
console.log('pathToFileURL :', here.href.slice(0, 60) + '…');
console.log('fileURLToPath :', fileURLToPath(here) === import.meta.filename);
console.log('espaços       :', pathToFileURL('/tmp/minha pasta/a#b.txt').href, '← # e espaço codificados');
