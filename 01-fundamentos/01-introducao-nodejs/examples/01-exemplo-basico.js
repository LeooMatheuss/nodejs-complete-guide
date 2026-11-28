/**
 * Exemplo 01 (básico) — Conhecendo o runtime.
 *
 * Entrada:       nenhuma.
 * Processamento: lê informações expostas pelo próprio Node.js.
 * Saída:         versões dos componentes, plataforma e verificação de globais.
 *
 * Executar: node examples/01-exemplo-basico.js
 */

// `process` é um objeto global do Node: não precisa de import.
// process.versions lista as versões dos componentes embutidos no binário.
const { node, v8, uv, openssl } = process.versions;

console.log('— Componentes do runtime —');
console.log(`Node.js : v${node}`);
console.log(`V8      : ${v8}   (motor que executa o JavaScript)`);
console.log(`libuv   : ${uv}   (event loop e I/O assíncrono)`);
console.log(`OpenSSL : ${openssl} (criptografia/TLS)`);

// process.release.lts traz o codinome da linha LTS (ex.: "Jod") ou undefined
// quando a versão em uso não é LTS.
console.log(`LTS     : ${process.release.lts ?? 'não (versão Current)'}`);

console.log('\n— Ambiente —');
console.log(`Plataforma : ${process.platform} / arquitetura ${process.arch}`);
console.log(`PID        : ${process.pid}`);
console.log(`Diretório  : ${process.cwd()}`);

console.log('\n— Globais: navegador × Node —');
// typeof em um identificador inexistente não lança erro: devolve "undefined".
const globals = ['globalThis', 'window', 'document', 'process', 'Buffer', 'fetch', 'setImmediate'];
for (const name of globals) {
  // Acessamos via globalThis para checar a existência sem ReferenceError.
  const available = typeof globalThis[name] !== 'undefined';
  console.log(`${name.padEnd(12)} ${available ? '✔ disponível' : '✖ inexistente'}`);
}
